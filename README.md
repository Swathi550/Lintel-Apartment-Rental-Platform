Lintel – Apartment Rental Platform

Lintel is a full-stack apartment rental platform designed to make property searching and rental management easier for tenants and landlords. It provides a simple way to discover properties, manage listings, and handle rental requests through separate user dashboards.

The platform also integrates AI-powered property descriptions and a recommendation system to improve the property discovery experience.

Key Features

- User Authentication: Secure registration and login using JWT authentication.
- Role-Based Access: Separate access and dashboards for tenants and landlords.
- Property Discovery: Browse available rental properties and search or filter listings.
- Property Management: Landlords can create, update, and delete their property listings.
- Rental Requests: Tenants can submit rental requests, while landlords can manage them.
- AI-Powered Descriptions: Uses Google Gemini to generate property descriptions.
- Property Recommendations: A hybrid recommendation engine helps users discover relevant properties.
- Ownership Validation: Ensures landlords can manage only their own property listings.
- Responsive Interface: Designed to provide a smooth experience across different screen sizes.

Technology Stack

Component| Technologies
Frontend| React, Vite, JavaScript, CSS
Backend| Node.js, Express.js
Database| MongoDB, Mongoose
Authentication| JWT, Bcrypt
AI Integration| Google Gemini API
Security| Helmet, CORS, Express Rate Limit, Zod
File Handling| Multer
Deployment| Vercel

Project Architecture

Lintel follows a client-server architecture.

- Frontend: Provides the user interface, dashboards, property browsing, and rental request interactions.
- Backend: Handles API requests, authentication, authorization, property operations, and rental request management.
- Database: MongoDB stores user, property, and rental request information.
- AI Integration: Google Gemini supports AI-generated property descriptions, while the recommendation engine helps identify relevant listings.

User Roles

Tenant

- Browse and explore available properties.
- View property details.
- Submit rental requests.
- Access the tenant dashboard.

Landlord

- Create and manage property listings.
- Update or remove owned properties.
- View and manage rental requests.
- Access the landlord dashboard.

Getting Started

Prerequisites

- Node.js and npm
- MongoDB database
- Google Gemini API key for AI-powered functionality

Installation

1. Clone the repository:

git clone <repository-url>
cd Lintel-Apartment-Rental-Platform

2. Install project dependencies:

npm run install:all

3. Configure environment variables by creating the required ".env" files using the provided ".env.example" files. Add the MongoDB connection string, JWT configuration, and Gemini API key where required.

4. Seed sample data if needed:

npm run seed

5. Start the development server:

npm run dev

Live Application

"Open Lintel – Apartment Rental Platform" (https://lintel-apartment-rental-platform.vercel.app/)

Documentation

Additional technical information about the system architecture and AI integration is available in the "docs" directory, including "AI_AND_ARCHITECTURE.md".

Author

Swathi Parameswaran

Developed as a full-stack project combining web development, database management, authentication, and AI integration.
