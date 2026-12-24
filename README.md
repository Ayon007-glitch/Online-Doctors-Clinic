# 🏥 YourDoctorNow
A Full-Stack Online Healthcare and Doctor Appointment Management Platform

**A Full-Stack Online Healthcare and Doctor Appointment Management Platform**

Online Doctors Clinic is a full-stack web application designed to connect patients with doctors and simplify healthcare appointment management. It provides separate dashboards and functionalities for Patients, Doctors, and Administrators.

Patients can register, explore doctors, book appointments, manage their profiles, and make online payments. Doctors can manage their profiles, availability, and appointments, while administrators can manage users, doctors, applications, appointments, and clinic activities.

---

## 🌐 Live Demo

| Component | Link |
|---|---|
| Website | https://online-doctors-clinic.pages.dev |
| Backend API | https://online-doctors-clinic.onrender.com |
| GitHub Repository | https://github.com/Ayon007-glitch/Online-Doctors-Clinic |

**Deployment Information:**
- Frontend is hosted on Cloudflare Pages.
- Backend is hosted on Render.
- Production database is hosted on TiDB Cloud.
- The backend uses a free Render instance, which may take some time to respond after inactivity.
- Razorpay is currently configured in test mode.

---

## ✨ Features

### 👤 1. Patient Module

- Patient registration and login.
- Secure password encryption.
- Browse available doctors.
- View doctor information and profiles.
- Book doctor appointments.
- View and manage appointments.
- Update personal profile information.
- Change account password.
- Online payment integration using Razorpay.
- Appointment acceptance email notifications.

### 👨‍⚕️ 2. Doctor Module

- Doctor login and dashboard.
- Apply for doctor registration.
- Manage doctor profile information.
- View patient appointments.
- Manage appointment availability.
- Accept or manage appointment requests.

### 🛡️ 3. Admin Module

- Admin login and dashboard.
- Manage registered doctors.
- Review and approve doctor applications.
- Manage patient information.
- View and manage appointments.
- Manage doctor requests.
- View and manage contact messages.
- Monitor overall clinic activities.

### 🌍 4. General Features

- Responsive user interface.
- Separate dashboards for Patients, Doctors, and Admins.
- Contact and enquiry functionality.
- Online appointment management.
- REST API-based frontend and backend communication.
- Cloud-based application deployment.
- Email notification integration using Google Apps Script.

---

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Java 21
- Spring Boot
- Spring Data JPA
- Spring Security
- Hibernate
- Maven
- RESTful APIs

### Database
- MySQL
- TiDB Cloud (MySQL-compatible database)

### Payment Integration
- Razorpay (Test Mode)

### Email Notification Integration
- Google Apps Script
- Gmail
- Java HTTP Client
- HTTPS REST communication

### Cloud Deployment
- Cloudflare Pages – Frontend Hosting
- Render – Backend Hosting
- TiDB Cloud – Database Hosting

### Development Tools
- Visual Studio Code
- IntelliJ IDEA
- MySQL Workbench
- Git
- GitHub
- Postman

---

## 🏗️ System Architecture

The application follows a full-stack client-server architecture.

```text
             PATIENT / DOCTOR / ADMIN
                       |
                       v
                REACT FRONTEND
                    (Vite)
                       |
                       v
                  REST APIs
                       |
                       v
              SPRING BOOT BACKEND
                       |
          +------------+-------------+
          |            |             |
          v            v             v
      SPRING DATA   SPRING        RAZORPAY
         JPA        SECURITY      PAYMENT
          |
          v
       TiDB CLOUD
   (MySQL Compatible)


          APPOINTMENT ACCEPTANCE
                    |
                    v
             SPRING BOOT
               BACKEND
                    |
             HTTPS POST REQUEST
                    |
                    v
            GOOGLE APPS SCRIPT
                    |
                    v
             ADMIN GMAIL ACCOUNT
                    |
                    v
          PATIENT EMAIL NOTIFICATION
```

### Deployment Architecture

- Frontend: Cloudflare Pages
- Backend: Render
- Database: TiDB Cloud
- Email service: Google Apps Script using Gmail

---

## 📂 Project Structure

```text
Online_Doctor_clinic_project/
│
├── Frontend-ODC/
│   └── Frontend-ODC/
│       │
│       ├── public/
│       ├── src/
│       │   ├── components/
│       │   ├── pages/
│       │   ├── services/
│       │   └── assets/
│       │
│       ├── package.json
│       └── vite.config.js
│
├── OnlineDoctorsClinic/
│   └── OnlineDoctorsClinic/
│       │
│       ├── src/
│       │   ├── main/
│       │   │   ├── java/
│       │   │   │   └── org/example/onlinedoctorsclinic/
│       │   │   │       ├── controller/
│       │   │   │       ├── service/
│       │   │   │       ├── repository/
│       │   │   │       ├── entity/
│       │   │   │       └── dto/
│       │   │   │
│       │   │   └── resources/
│       │   │       └── application.properties
│       │   │
│       │   └── test/
│       │
│       ├── pom.xml
│       └── mvnw
│
└── README.md
```

**Note:** The local `application.properties` file contains private configuration and is excluded from Git tracking.

---

## ⚙️ Installation and Setup

Follow these steps to run the project locally.

### Prerequisites

Install the following software:

- Java JDK 21
- Node.js and npm
- MySQL Server or a compatible TiDB database
- Git
- Visual Studio Code or IntelliJ IDEA

### 1. Clone the Repository

```bash
git clone https://github.com/Ayon007-glitch/Online-Doctors-Clinic.git
```

Navigate into the project directory:

```bash
cd Online-Doctors-Clinic
```

### 2. Frontend Setup

Navigate to the frontend directory:

```bash
cd Frontend-ODC/Frontend-ODC
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:5173
```

To create a production build:

```bash
npm run build
```

### 3. Backend Setup

Open another terminal and navigate to the backend directory:

```bash
cd OnlineDoctorsClinic/OnlineDoctorsClinic
```

Configure the database connection and required application credentials before starting the backend.

Run the Spring Boot application on Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

On Linux or macOS:

```bash
./mvnw spring-boot:run
```

The backend will normally run at:

```text
http://localhost:8080
```

To build the backend:

```powershell
.\mvnw.cmd clean package -DskipTests
```

---

## 🔐 Environment Configuration

The backend requires database, payment, and email configuration.

Use environment variables for production configuration on Render. For local development, use an untracked `application.properties` file.

### Database Configuration

| Environment Variable | Description |
|---|---|
| `SPRING_DATASOURCE_URL` | Database connection URL |
| `SPRING_DATASOURCE_USERNAME` | Database username |
| `SPRING_DATASOURCE_PASSWORD` | Database password |
| `SPRING_JPA_HIBERNATE_DDL_AUTO` | Hibernate schema management configuration |

### Razorpay Configuration

| Environment Variable | Description |
|---|---|
| `RAZORPAY_KEY_ID` | Razorpay API Key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay API Secret |

### Google Apps Script Email Configuration

The application uses Google Apps Script to send appointment acceptance notifications through the administrator's Gmail account.

This approach uses HTTPS communication between the Spring Boot backend and Google Apps Script instead of relying on direct SMTP connections from Render.

| Environment Variable | Description |
|---|---|
| `GOOGLE_APPS_SCRIPT_URL` | Deployed Google Apps Script Web App URL |
| `GOOGLE_APPS_SCRIPT_SECRET` | Private shared secret used to authenticate backend requests |

**Email notification workflow:**

1. A doctor accepts a patient appointment.
2. The backend updates the appointment status to `ACCEPTED`.
3. The backend sends an HTTPS POST request to Google Apps Script.
4. Google Apps Script validates the shared secret.
5. Gmail sends the appointment acceptance email to the patient's registered email address.

The email includes appointment-related information.

The appointment acceptance is saved independently of email delivery, so an email failure should not undo the appointment status update.


### JPA Configuration

Example local configuration:

```properties
spring.jpa.hibernate.ddl-auto=update
spring.jpa.generate-ddl=true
spring.jpa.show-sql=true
spring.jpa.database-platform=org.hibernate.dialect.MySQLDialect
```

### Security Notice

- Never upload database passwords to GitHub.
- Never expose Razorpay secret keys.
- Never upload Gmail app passwords or other email credentials.
- Never commit the private Google Apps Script shared secret.
- Keep sensitive configuration files out of public repositories.
- Configure production credentials through Render Environment Variables.
- Do not share the deployed Apps Script URL and secret together publicly.

---

## 💳 Payment Integration

The application integrates Razorpay for online appointment payment processing.

Features include:

- Razorpay payment gateway integration.
- Test mode payment processing.
- API credential configuration.
- Online payment workflow.

**Note:** Razorpay is currently configured in test mode. Real payments require appropriate live credentials and production configuration.

---

## 📧 Email Notification Integration

The application includes an appointment acceptance email notification integration using Google Apps Script and Gmail.

### Why Google Apps Script?

The backend is hosted on Render's free instance. Direct SMTP connections can fail because outbound SMTP connections may be restricted.

Google Apps Script provides an HTTPS-based approach for sending email through the administrator's Gmail account.

### Email Notification Process

- A doctor accepts an appointment.
- The backend saves the appointment as accepted.
- The backend sends appointment details to the deployed Apps Script Web App.
- Apps Script validates the private shared secret.
- Gmail sends the notification to the patient's registered email address.

The email sender is the administrator's Gmail account, while the recipient is the patient's email address.

---

## 🗄️ Database Information

The application uses a relational database with Spring Data JPA and Hibernate.

The production database is hosted on TiDB Cloud.

The application currently uses the following main tables:

| Table Name | Purpose |
|---|---|
| `user` | Stores patient and user information |
| `doctor` | Stores doctor information |
| `appointment` | Stores appointment details |
| `doctor_availability` | Manages doctor availability |
| `doctor_request` | Stores doctor registration requests |
| `contact_message` | Stores contact enquiries |

Hibernate is configured to manage database schema updates.

---

## 🚀 Deployment

The application is deployed using cloud hosting services.

| Application Component | Hosting Platform |
|---|---|
| React Frontend | Cloudflare Pages |
| Spring Boot Backend | Render |
| Database | TiDB Cloud |
| Email Notifications | Google Apps Script and Gmail |

### Live Deployment Links

- Website: https://online-doctors-clinic.pages.dev
- Backend: https://online-doctors-clinic.onrender.com
- Repository: https://github.com/Ayon007-glitch/Online-Doctors-Clinic

The frontend communicates with the backend through REST APIs. The backend handles business logic, authentication, database operations, payment integration, and email notification requests.

---

## 🎯 Project Objectives

The main objectives of Online Doctors Clinic are:

- To simplify the process of finding doctors online.
- To make doctor appointment booking easier.
- To provide separate facilities for patients, doctors, and administrators.
- To improve appointment and availability management.
- To integrate online payment functionality.
- To provide appointment-related email notifications.
- To provide a convenient and accessible digital healthcare platform.

---

## 🔮 Future Enhancements

Potential improvements for the project include:

- Appointment reminders and notifications.
- Advanced doctor search and filtering.
- Medical history management.
- Prescription management.
- Enhanced analytics for administrators.
- Improved payment verification and transaction management.
- Additional notification and communication features.

---

## 👨‍💻 Developer

**Developed by: Ayon Mondal and Rajanya Saha**

GitHub: https://github.com/Ayon007-glitch

Project Repository: https://github.com/Ayon007-glitch/Online-Doctors-Clinic

---

## 📄 License

This project is developed for educational and learning purposes.

---

⭐ If you find this project useful, consider giving the repository a star on GitHub!

**Thank you for visiting Online Doctors Clinic!** 🏥
