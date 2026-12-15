package org.example.onlinedoctorsclinic.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DoctorDashboardDTO {
    private String doctorName;

    private String specialization;

    private int totalAppointments;

    private int pendingAppointments;

    private int acceptedAppointments;

    private int rejectedAppointments;

    private int cancelledAppointments;
}
