package com.vanguardops.factory;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest(classes = FactoryApplication.class)
@AutoConfigureMockMvc
@ActiveProfiles("test")
class FactoryWorkflowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void fullDemoWorkflowUpdatesDashboardAndMaintainsIntegrity() throws Exception {
        // 1. Seeded dashboard loads with expected baseline counts
        mockMvc.perform(get("/api/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalEmployees", greaterThanOrEqualTo(10)))
                .andExpect(jsonPath("$.totalMachines", greaterThanOrEqualTo(6)))
                .andExpect(jsonPath("$.productionChart", hasSize(7)));

        // 2. Add a new employee and prevent duplicate employee ID
        String empJson = """
                {
                  "employeeCode": "EMP-1999",
                  "fullName": "Jordan Vance",
                  "department": "Assembly",
                  "designation": "Robotics Operator",
                  "contactNumber": "+1-313-555-0999",
                  "shift": "Shift A (06:00)",
                  "employmentStatus": "Active",
                  "presentToday": true
                }
                """;
        mockMvc.perform(post("/api/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(empJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.employeeCode").value("EMP-1999"));

        mockMvc.perform(post("/api/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(empJson))
                .andExpect(status().isConflict());

        // 3. Add a machine and update its status
        String machineJson = """
                {
                  "machineCode": "CNC-099",
                  "machineName": "Vertical Milling Center 99",
                  "machineType": "CNC Mill",
                  "department": "CNC Machining",
                  "currentStatus": "Running",
                  "lastMaintenanceDate": "2026-11-15"
                }
                """;
        MvcResult machineRes = mockMvc.perform(post("/api/machines")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(machineJson))
                .andExpect(status().isCreated())
                .andReturn();
        long machineId = objectMapper.readTree(machineRes.getResponse().getContentAsString()).get("id").asLong();

        // 4. Add production record for today and verify completion calculation
        String prodJson = """
                {
                  "batchCode": "BCH-999",
                  "productSku": "AX-999 Prototype Frame",
                  "machineId": %d,
                  "productionDate": "%s",
                  "targetProduction": 1000,
                  "actualProduction": 850,
                  "scrapCount": 5
                }
                """.formatted(machineId, LocalDate.now().toString());
        mockMvc.perform(post("/api/production")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(prodJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.completionPercentage").value(85.0));

        // 5. Create maintenance request -> machine status becomes Under Maintenance
        String maintJson = """
                {
                  "machineId": %d,
                  "issueDescription": "Spindle thermal sensor alert",
                  "assignedTechnician": "Devon Mercer",
                  "priority": "High"
                }
                """.formatted(machineId);
        MvcResult maintRes = mockMvc.perform(post("/api/maintenance")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(maintJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("Pending"))
                .andReturn();
        long maintId = objectMapper.readTree(maintRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(get("/api/machines/" + machineId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentStatus").value("Under Maintenance"));

        // 6. Complete maintenance request -> machine returns to Running
        mockMvc.perform(put("/api/maintenance/" + maintId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"Completed\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Completed"));

        mockMvc.perform(get("/api/machines/" + machineId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentStatus").value("Running"));

        // 7. Create safety incident and update status
        String safetyJson = """
                {
                  "title": "Forklift Horn Malfunction",
                  "description": "Bay A2 forklift warning horn intermittent during shift start.",
                  "location": "Bay A2",
                  "priority": "Medium",
                  "incidentDate": "%s",
                  "reportedBy": "Elena Vance"
                }
                """.formatted(LocalDate.now().toString());
        MvcResult safetyRes = mockMvc.perform(post("/api/safety")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(safetyJson))
                .andExpect(status().isCreated())
                .andReturn();
        long safetyId = objectMapper.readTree(safetyRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(put("/api/safety/" + safetyId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"Investigating\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Investigating"));

        // 8. Dashboard reflects updated counts
        MvcResult dashRes = mockMvc.perform(get("/api/dashboard"))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode dash = objectMapper.readTree(dashRes.getResponse().getContentAsString());
        assert dash.get("totalEmployees").asInt() >= 11;
        assert dash.get("totalMachines").asInt() >= 7;
        assert dash.get("openSafetyIncidents").asInt() >= 3;
    }
}
