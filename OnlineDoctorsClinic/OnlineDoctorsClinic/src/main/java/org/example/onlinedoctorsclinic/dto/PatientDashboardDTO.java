package org.example.onlinedoctorsclinic.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PatientDashboardDTO {

    private String patientName;

    private int totalAppointments;

    private int pendingAppointments;

    private int acceptedAppointments;

    private int rejectedAppointments;

    private int cancelledAppointments;

}
