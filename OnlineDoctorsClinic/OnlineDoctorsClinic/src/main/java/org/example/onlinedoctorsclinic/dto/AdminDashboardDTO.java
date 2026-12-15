
package org.example.onlinedoctorsclinic.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AdminDashboardDTO {

    private long totalUsers;
    private long totalDoctors;
    private long pendingDoctorRequests;
    private long approvedDoctors;

    private long totalAppointments;
    private long pendingAppointments;
    private long acceptedAppointments;
    private long rejectedAppointments;
    private long cancelledAppointments;
}
