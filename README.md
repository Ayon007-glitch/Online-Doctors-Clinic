# 🏥 Online Doctors Clinic

**A Full-Stack Online Healthcare and Doctor Appointment Management Platform**

Online Doctors Clinic is a full-stack web application designed to connect patients with doctors and simplify the process of managing healthcare appointments. The platform provides separate dashboards and functionalities for Patients, Doctors, and Administrators.

Patients can explore doctors, create accounts, book appointments, manage their profiles, and make online payments. Doctors can manage their profiles, availability, and appointments, while administrators can manage doctors, users, applications, appointments, and clinic activities.

---

## 🌐 Live Demo

| Component | Link |
|---|---|
| Website | https://online-doctors-clinic.pages.dev |
| Backend API | https://online-doctors-clinic.onrender.com |
| GitHub Repository | https://github.com/Ayon007-glitch/Online-Doctors-Clinic |

**Note:** The backend is hosted on Render's free instance, which may take some time to respond after a period of inactivity. Razorpay is configured in test mode.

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

### 👨‍⚕️ 2. Doctor Module

- Doctor login and dashboard.
- Apply for doctor registration.
- Manage doctor profile information.
- View patient appointments.
- Manage appointment availability.
- Track and manage appointment requests.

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
- Email configuration for application notifications.
- REST API-based frontend and backend communication.
- Cloud-based application deployment.

---

## 🛠️ Technologies Used

### Frontend

- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend

- Java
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
                            |
                            v
                  REACT FRONTEND
                     (Vite)
                            |
                            |
                      REST API
                            |
                            v
                 SPRING BOOT BACKEND
                            |
             +--------------+--------------+
             |              |              |
             v              v              v
         SPRING DATA     SPRING         RAZORPAY
             JPA         SECURITY       PAYMENT
             |
             |
             v
          TiDB CLOUD
        (MySQL Compatible)
```

**Deployment Architecture:**

- Frontend: Cloudflare Pages
- Backend: Render
- Database: TiDB Cloud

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

---

## ⚙️ Installation and Setup

Follow these steps to run the project locally.

### Prerequisites

Install the following software:

- Java JDK (compatible with your Spring Boot configuration).
- Node.js and npm.
- MySQL Server or a compatible TiDB database.
- Git.
- Visual Studio Code or IntelliJ IDEA.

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

### 3. Backend Setup

Open another terminal and navigate to the backend directory:

```bash
cd OnlineDoctorsClinic/OnlineDoctorsClinic
```

Configure your database connection and application credentials before starting the backend.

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

---

## 🔐 Environment Configuration

The backend requires database, email, and payment gateway credentials.

Configure these values using environment variables or your local, untracked `application.properties` file.

### Database Configuration

| Environment Variable | Description |
|---|---|
| SPRING_DATASOURCE_URL | Database connection URL |
| SPRING_DATASOURCE_USERNAME | Database username |
| SPRING_DATASOURCE_PASSWORD | Database password |

### Razorpay Configuration

| Environment Variable | Description |
|---|---|
| RAZORPAY_KEY_ID | Razorpay API Key ID |
| RAZORPAY_KEY_SECRET | Razorpay API Secret |

### Email Configuration

| Environment Variable | Description |
|---|---|
| SPRING_MAIL_HOST | SMTP server hostname |
| SPRING_MAIL_USERNAME | Email account username |
| SPRING_MAIL_PASSWORD | Email app password |
| SPRING_MAIL_PORT | SMTP server port |

### JPA Configuration

```properties
spring.jpa.hibernate.ddl-auto=update
spring.jpa.generate-ddl=true
spring.jpa.show-sql=true
spring.jpa.database-platform=org.hibernate.dialect.MySQLDialect
```

**Important Security Notice:**

- Never upload database passwords to GitHub.
- Never expose Razorpay secret keys.
- Never upload Google app passwords or email credentials.
- Keep sensitive configuration files out of public repositories.
- Configure production credentials through Render Environment Variables.

---

## 💳 Payment Integration

The application integrates Razorpay for online appointment payment processing.

Features include:

- Razorpay payment gateway integration.
- Test mode payment processing.
- Secure API credential configuration.
- Online payment workflow.

**Note:** Razorpay is currently configured in test mode. Real payments require the appropriate live credentials and production configuration.

---

## 🗄️ Database Information

The application uses a relational database with Spring Data JPA and Hibernate.

The production database is hosted on TiDB Cloud.

The application currently uses the following main tables:

| Table Name | Purpose |
|---|---|
| user | Stores patient information |
| doctor | Stores doctor information |
| appointment | Stores appointment details |
| doctor_availability | Manages doctor availability |
| doctor_request | Stores doctor registration requests |
| contact_message | Stores contact enquiries |

Hibernate is configured to manage database schema updates.

---

## 🚀 Deployment

The application is deployed using cloud hosting services.

| Application Component | Hosting Platform |
|---|---|
| React Frontend | Cloudflare Pages |
| Spring Boot Backend | Render |
| Database | TiDB Cloud |

The frontend communicates with the backend through REST APIs, while the backend handles business logic, authentication, database operations, and payment integration.

---

## 🎯 Project Objectives

The main objectives of Online Doctors Clinic are:

- To simplify the process of finding doctors online.
- To make doctor appointment booking easier.
- To provide separate facilities for patients, doctors, and administrators.
- To improve appointment and availability management.
- To integrate online payment functionality.
- To provide a convenient and accessible digital healthcare platform.

---

## 🔮 Future Enhancements

Potential improvements for the project include:

- Online video consultations.
- Appointment reminders and notifications.
- Advanced doctor search and filtering.
- Medical history management.
- Prescription management.
- Enhanced analytics for administrators.
- Improved payment verification and transaction management.

---

## 👨‍💻 Developer

**Developed by: Ayon Mondal.**

GitHub: https://github.com/Ayon007-glitch

Project Repository: https://github.com/Ayon007-glitch/Online-Doctors-Clinic

---

## 📄 License

This project is developed for educational and learning purposes.

---

⭐ If you find this project useful, consider giving the repository a star on GitHub!

**Thank you for visiting Online Doctors Clinic!** 🏥
