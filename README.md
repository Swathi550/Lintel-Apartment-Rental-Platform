Lintel – Apartment Rental Platform

Lintel is a full-stack apartment rental platform that simplifies property searching and rental management for tenants and landlords. It allows users to explore properties, manage listings, and handle rental requests. The platform also integrates AI-powered property descriptions and recommendations.

Features

- User registration and login with JWT authentication.
- Separate Tenant and Landlord dashboards.
- Browse, search, and filter rental properties.
- Create, edit, and delete property listings.
- Submit and manage rental requests.
- AI-generated property descriptions using Google Gemini.
- Hybrid property recommendation engine.
- Role-based access control and landlord ownership validation.
- Responsive user interface.

Technology Stack

- Frontend: React, Vite, JavaScript, CSS
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Authentication: JWT, Bcrypt
- AI Integration: Google Gemini API
- Security: Helmet, CORS, Express Rate Limit, Zod
- File Handling: Multer
- Deployment: Vercel

Project Architecture

Lintel follows a client-server architecture.

- Frontend: Handles the user interface, dashboards, property browsing, and rental interactions.
- Backend: Manages API requests, authentication, authorization, and business logic.
- Database: MongoDB stores user, property, and rental request data.
- AI Integration: Gemini generates property descriptions, while the recommendation engine suggests relevant properties.

User Roles

Tenant

- Browse available properties.
- View property details.
- Submit rental requests.
- Access the tenant dashboard.

Landlord

- Add and manage property listings.
- Update or delete owned properties.
- View and manage rental requests.
- Access the landlord dashboard.

Installation and Setup

Prerequisites

- Node.js
- npm
- MongoDB
- Google Gemini API key

Steps

1. Clone the repository

git clone https://github.com/Swathi550/Lintel-Apartment-Rental-Platform.git
cd Lintel-Apartment-Rental-Platform

2. Install dependencies

npm run install:all

3. Configure environment variables

Create the required ".env" files using the provided ".env.example" files. Add your MongoDB connection string, JWT configuration, and Gemini API key.

4. Seed sample data (optional)

npm run seed

5. Start the application

npm run dev

Live Demo

"Lintel – Apartment Rental Platform" (https://lintel-apartment-rental-platform.vercel.app/)

Documentation

Refer to the "docs" directory for technical information, including "AI_AND_ARCHITECTURE.md".

Author

Swathi Parameswaran
