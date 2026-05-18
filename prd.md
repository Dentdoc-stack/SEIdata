# Product Requirement Document (PRD)

## Project Name: KP Special Education Management & Mapping System (KP-SEMMS)

**Version:** 1.0

**Date:** May 2026

**Status:** Approved for Implementation

---

## 1. Executive Summary & Objectives

The Social Welfare Department of Khyber Pakhtunkhwa manages various special education centers tracking multiple vectors of disability data. While the current static map successfully visualizes the 2016–17 dataset, it lacks data persistence, real-time interactivity, historical trend analysis, and an administrative portal for multi-user updates.

**KP-SEMMS** transforms this prototype into a full-scale, secure, dynamic web application. The core objectives are to provide public analytical insights through a geospatial dashboard and empower department personnel with a secure backend to update enrollment data, manage center locations, and track administrative contacts seamlessly.

---

## 2. User Personas

### 2.1 Public Viewer (Policy Makers, Researchers, Citizens)

* **Goal:** Understand state-wide and regional distribution of special education resources.
* **Needs:** A clean dashboard to filter data by district, gender, or specific disability type without overwhelming technical knowledge.
* **Pain Point:** Static files do not allow them to isolate center-specific operations or view multi-year growth patterns.

### 2.2 Department Admin / Data Entry Operator

* **Goal:** Keep the portal's system records continuously accurate.
* **Needs:** Simple web forms to add newly established centers, update annual enrollment counts, and change head-of-institution details.
* **Pain Point:** Editing raw JavaScript arrays or JSON configuration files is prone to operational errors and breaks layout code.

---

## 3. Functional Requirements

### 3.1 Public Dashboard & Geospatial Mapping Interface

* **Dynamic View Scale:** The mapping engine must automatically adjust from regional district hulls to individual center markers based on zoom levels or active search parameters.
* 
**Interactive Filtering System:** * Toggles for **All**, **Deaf & Dumb (D&D)**, **Mental Retardation & Physical Handicap (MR & PH)**, and **Visually Impaired (VI)** categories.


* Switching categories must trigger automated, fluid recalculations of marker radii and sidebar ranking orders.


* **Rich Information Windows (Popups/Tooltips):**
* Selecting a center or district marker opens a detailed popover displaying precise metrics.
* Must include automated visual bar segments highlighting the male/female enrollment ratio.


* Must render operational metadata, including the incharge's name, active telephone number, and physical mailing address.


* Includes a direct link pointing out to Google Maps using exact latitude and longitude coordinates.





### 3.2 Sidebar Directory & Live Leaderboard

* **Instant Filter Search:** A quick-search text input filtering down the visible list as characters are typed.
* **Leaderboard Sort Hierarchy:** * Automatically ranks and sorts entities descending by total volume based on the active disability classification.
* Clicking a listed entity repositions the map focal point directly onto its coordinates and triggers its detail popup automatically.



### 3.3 Administrative Management Portal (Backend Control Panel)

* **Secure Authorization Session:** User sign-in interface utilizing encrypted role-based permissions (Super Admin vs. Regional Operator).
* **Granular Records Interface (CRUD):** * Web forms allowing full control to Create, Read, Update, or Delete records across districts, specific centers, and personnel fields.
* **Data Ingestion Tool:** A file upload utility accepting standardized CSV schema formats to execute large bulk system updates safely.

---

## 4. Data Dictionary & Relational Architecture

To properly manage the structural variance between general district counts and granular institution properties, the platform uses a relational database schema.

### 4.1 Database Table Layouts

#### Table 1: `districts`

| Column Attribute | Data Typing | Key Type | Operational Definition / Rules |
| --- | --- | --- | --- |
| `id` | INT | Primary Key | Auto-incrementing unique identifier. |
| `name` | VARCHAR(100) | Unique | The official district name (e.g., Peshawar, Swat).

 |

#### Table 2: `centers`

| Column Attribute | Data Typing | Key Type | Operational Definition / Rules |
| --- | --- | --- | --- |
| `id` | INT | Primary Key | Auto-incrementing center identifier. |
| `district_id` | INT | Foreign Key | Links directly to `districts.id`. |
| `name` | VARCHAR(255) | None | Official institutional name.

 |
| `category` | ENUM | None | Explicitly constrained to: `['DD', 'MR_PH', 'VI']`.

 |
| `address` | TEXT | None | Registered physical location text.

 |
| `latitude` | DECIMAL(9,6) | None | Spatial map coordinates.

 |
| `longitude` | DECIMAL(9,6) | None | Spatial map coordinates.

 |

#### Table 3: `enrollment_records`

| Column Attribute | Data Typing | Key Type | Operational Definition / Rules |
| --- | --- | --- | --- |
| `id` | INT | Primary Key | Auto-incrementing identity key. |
| `center_id` | INT | Foreign Key | Links directly to `centers.id`. |
| `academic_year` | VARCHAR(10) | None | Tracks time series (e.g., `'2016-17'`).

 |
| `boys_count` | INT | None | Registered male students.

 |
| `girls_count` | INT | None | Registered female students.

 |
| `total_count` | INT | None | Programmatic computed field: `boys_count` + `girls_count`.

 |

#### Table 4: `incharges`

| Column Attribute | Data Typing | Key Type | Operational Definition / Rules |
| --- | --- | --- | --- |
| `id` | INT | Primary Key | Auto-incrementing manager record identity. |
| `center_id` | INT | Foreign Key | Links directly to `centers.id`. |
| `name` | VARCHAR(150) | None | Assigned manager name.

 |
| `phone_number` | VARCHAR(30) | None | Contact point telephone number.

 |

### 4.2 Known Edge Cases & Validation Constraints

* 
**Zero-Enrollment Check:** The system must gracefully handle operational entities that have active facilities but zero registered student records (e.g., Buner district reporting 1 center with 0 active enrollment).


* 
**Historical Variances:** The database must accommodate five-year trend data arrays to reflect shifts across core categories (such as tracking the 14.79% state-wide expansion of D&D centers across the 2012–2017 timeline).



---

## 5. Technical Coding Architecture

The system utilizes a decoupled modern web architecture to guarantee optimized client-side load performance and simple data scaling.

```
       +---------------------------------------------+
       |             Client Browser                  |
       |  (Next.js App Router + TailwindCSS UI)      |
       +---------------------------------------------+
                              |
                     HTTPS API Requests 
                              |
                              v
       +---------------------------------------------+
       |              API Gateways                   |
       |     (Next.js Serverless Route Handlers)     |
       +---------------------------------------------+
                              |
                    PostgreSQL Connection
                              |
                              v
       +---------------------------------------------+
       |               Database Layer                |
       |        (Supabase / PostgreSQL Instance)     |
       +---------------------------------------------+

```

### 5.1 Presentation UI Layout Layer

* **Core Application Framework:** **Next.js (React)** leveraging the optimized App Router structure.
* **Style Engine:** **TailwindCSS** configured with fluid responsive breaks (`sm`, `md`, `lg`) to scale natively across mobile phones, tablets, and high-resolution workflow monitors.
* **Map Vector Engine:** **React-Leaflet** integrated with standard **CartoDB Light All** map layer endpoints to serve high-contrast background tiles.

### 5.2 Server & Storage Infrastructure

* **Database Engine:** **Supabase (PostgreSQL)**, providing high-speed indexing, relational integrity, and built-in administrative user accounts out of the box.
* **Server Middleware Architecture:** Next.js Serverless Route Handlers deployed as decoupled secure API endpoints.

---

## 6. Non-Functional Requirements

### 6.1 Performance & Rendering Standards

* **Marker Rendering:** The geospatial interactive interface must smoothly handle up to 500 simultaneous vector bubble circles without dropping application frames or encountering processing lag.
* **Initial Page Load Target:** The dashboard must reach an interactive state within 1.8 seconds on standard 3G/4G network configurations typical of regional settings.

### 6.2 Application Security

* **Transport Encryption:** Force all web interactions through strict SSL/TLS secure connection paths.
* **Input Validation Sanitization:** Ensure strict server-side processing checks on all CRUD administration actions and file parsing utilities to reject malicious data injections.