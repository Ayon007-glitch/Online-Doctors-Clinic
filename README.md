# 🏥 Online Doctors Clinic

An online healthcare platform that connects patients with doctors and makes doctor appointments easier to manage. The application provides separate facilities for patients, doctors, and administrators.

## 📌 About the Project

**Online Doctors Clinic** is a full-stack web application developed to simplify the process of finding doctors and managing medical appointments.

Patients can explore doctors, register, book appointments, and manage their profiles. Doctors can manage their appointments and profiles, while administrators can manage doctors, users, and clinic activities.

## ✨ Features

### 👤 Patient
- User registration and login
- Browse available doctors
- Book doctor appointments
- Manage personal profile
- View and manage appointments
- Change password

### 👨‍⚕️ Doctor
- Doctor login and dashboard
- Apply for doctor registration
- Manage doctor profile
- View appointments
- Manage availability

### 🛡️ Admin
- Admin login and dashboard
- Manage doctors and doctor applications
- Review pending doctor applications
- Manage appointments
- View user and clinic information
- Manage contact messages

### 🌐 General
- Responsive user interface
- Separate dashboards for different users
- Contact page
- Online appointment management
- Payment integration using Razorpay test mode

## 🛠️ Technologies Used

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

**Backend**
- Java
- Spring Boot
- Spring Data JPA
- Spring Security
- Maven

**Database**
- MySQL

**Payment Integration**
- Razorpay

**Development Tools**
- Visual Studio Code
- IntelliJ IDEA
- MySQL Workbench
- Git and GitHub

## 📂 Project Structure

```text
Online_Doctor_clinic_project/
│
├── Frontend-ODC/
│   └── Frontend-ODC/
│       ├── public/
│       ├── src/
│       │   ├── components/
│       │   ├── pages/
│       │   ├── services/
│       │   └── assets/
│       ├── package.json
│       └── vite.config.js
│
├── OnlineDoctorsClinic/
│   └── OnlineDoctorsClinic/
│       ├── src/
│       │   ├── main/
│       │   └── test/
│       ├── pom.xml
│       └── mvnw
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Ayon007-glitch/Online-Doctors-Clinic.git
```

### 2. Frontend Setup

Open the frontend directory:

```bash
cd Frontend-ODC/Frontend-ODC
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

### 3. Backend Setup

Open the backend directory:

```bash
cd OnlineDoctorsClinic/OnlineDoctorsClinic
```

Configure your MySQL database and application properties.

Run the Spring Boot application using:

```bash
./mvnw spring-boot:run
```

On Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

## 🔐 Configuration

Before running the backend, configure the following in your local `application.properties`:

- MySQL database URL
- Database username and password
- Email SMTP configuration (if required)
- Razorpay test API credentials

**Important:** Never upload database passwords, email passwords, or payment API secrets to a public repository.

## 🎯 Project Objective

The main objective of this project is to provide a convenient online platform for patients, doctors, and administrators to manage healthcare-related activities and appointments efficiently.

## 👨‍💻 Developer

**Developed by:** Ayon M.

GitHub: [Ayon007-glitch](https://github.com/Ayon007-glitch)

## 📄 License

This project is developed for educational and learning purposes.
