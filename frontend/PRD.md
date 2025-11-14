---
title: Product Requirements Document
app: glowing-kraken-sprint
created: 2025-11-14T17:56:00.679Z
version: 1
source: Deep Mode PRD Generation
---

# PRODUCT REQUIREMENTS DOCUMENT

## EXECUTIVE SUMMARY

**Product Vision:** A comprehensive car fleet maintenance system that enables small fleet owners to track their Turo rental vehicles, monitor maintenance schedules, and calculate return on investment across their entire fleet of 15-20 cars.

**Core Purpose:** Solves the problem of managing multiple rental vehicles by centralizing vehicle data, automating maintenance alerts based on mileage and manufacturer specifications, and providing clear ROI visibility for each vehicle in the fleet.

**Target Users:** Small fleet owners who rent their vehicles through Turo and need to manage maintenance schedules, track expenses, and monitor profitability across multiple vehicles.

**Key Features:**
- Vehicle Management (User-Generated Content) - Track purchase price, make, model, and vehicle details
- Maintenance Tracking (User-Generated Content) - Record completed maintenance and service history
- Planned Maintenance Alerts (System Data) - Automated alerts based on mileage and manufacturer schedules
- Usage & Earnings Tracking (Financial) - Input and track Turo usage data and rental income per vehicle
- ROI Calculation (System Data) - Automated calculation of return on investment per vehicle

**Complexity Assessment:** Simple

- **State Management:** Local (single-user fleet management)
- **External Integrations:** 0 (manual data entry from Turo)
- **Business Logic:** Moderate (maintenance scheduling calculations, ROI formulas)
- **Data Synchronization:** None (single-user system)

**MVP Success Metrics:**
- Users can add all their vehicles and track complete vehicle information
- Users can record maintenance events and view maintenance history
- System generates maintenance alerts based on mileage thresholds
- Users can input usage/earnings data and view ROI per vehicle
- Core workflows function without errors for 15-20 vehicles

## 1. USERS & PERSONAS

**Primary Persona:**
- **Name:** Fleet Owner Frank
- **Context:** Owns 15-20 cars that are rented through Turo, needs to stay on top of maintenance schedules to avoid breakdowns and maintain vehicle value
- **Goals:** 
  - Keep all vehicles properly maintained to maximize rental availability
  - Track which vehicles are most profitable
  - Never miss scheduled maintenance that could lead to costly repairs
  - Understand true ROI including all costs and income
- **Needs:**
  - Quick way to log maintenance when completed
  - Automatic reminders for upcoming maintenance
  - Clear view of each vehicle's financial performance
  - Easy input of Turo earnings and usage data

## 2. FUNCTIONAL REQUIREMENTS

### 2.1 User-Requested Features (All are Priority 0)

**FR-001: Vehicle Management**
- **Description:** Complete system to add, track, and manage fleet vehicles including purchase information, make, model, and current status
- **Entity Type:** User-Generated Content
- **User Benefit:** Centralizes all vehicle information in one place for easy fleet overview
- **Primary User:** Fleet Owner Frank
- **Lifecycle Operations:**
  - **Create:** Add new vehicle to fleet with purchase price, make, model, year, VIN, purchase date, and initial mileage
  - **View:** See complete vehicle details including all associated maintenance, usage, and financial data
  - **Edit:** Update vehicle information, current mileage, and status
  - **Delete:** Remove vehicle from fleet (when sold or retired)
  - **List/Search:** Browse all fleet vehicles, filter by make/model/status, search by VIN or name
  - **Additional:** 
    - Archive vehicles that are sold (maintains historical data)
    - Export vehicle data and history
    - Bulk mileage updates across multiple vehicles
- **Acceptance Criteria:**
  - [ ] Given fleet owner wants to add a vehicle, when they enter purchase price, make, model, year, VIN, and purchase date, then vehicle is created and appears in fleet list
  - [ ] Given vehicle exists, when user views it, then they see all vehicle details, maintenance history, usage data, and calculated ROI
  - [ ] Given vehicle exists, when user updates mileage or other details, then changes are saved and reflected immediately
  - [ ] Given vehicle exists, when user deletes it, then system asks for confirmation and removes vehicle from active fleet
  - [ ] Users can search/filter their vehicles by make, model, status, or VIN
  - [ ] Users can archive sold vehicles to maintain historical records
  - [ ] Users can export complete vehicle data including all associated records

**FR-002: Maintenance Event Tracking**
- **Description:** Complete system to record, view, and manage all maintenance performed on fleet vehicles including service type, cost, mileage, and service provider
- **Entity Type:** User-Generated Content
- **User Benefit:** Maintains complete service history for each vehicle, helps track maintenance costs, and provides documentation for resale
- **Primary User:** Fleet Owner Frank
- **Lifecycle Operations:**
  - **Create:** Log completed maintenance with service type, date, mileage, cost, service provider, and notes
  - **View:** See maintenance details and associated vehicle information
  - **Edit:** Update maintenance record details, costs, or notes
  - **Delete:** Remove incorrectly entered maintenance records
  - **List/Search:** View all maintenance across fleet or per vehicle, filter by service type or date range, search by service provider
  - **Additional:**
    - Attach receipts/photos to maintenance records
    - Export maintenance history per vehicle or entire fleet
    - Bulk import maintenance records
- **Acceptance Criteria:**
  - [ ] Given vehicle needs maintenance logged, when user enters service type, date, mileage, cost, and provider, then maintenance record is created and linked to vehicle
  - [ ] Given maintenance record exists, when user views it, then they see all service details and can access attached receipts
  - [ ] Given maintenance record exists, when user edits it, then updated information is saved and maintenance history reflects changes
  - [ ] Given maintenance record exists, when user deletes it, then system asks for confirmation and removes record
  - [ ] Users can search/filter maintenance records by vehicle, service type, date range, or provider
  - [ ] Users can attach photos or receipts to maintenance records
  - [ ] Users can export maintenance history for individual vehicles or entire fleet

**FR-003: Planned Maintenance Alerts**
- **Description:** Automated alert system that notifies users when vehicles are due for scheduled maintenance based on mileage intervals and manufacturer recommendations for specific make/model combinations
- **Entity Type:** System Data (generated by system based on rules)
- **User Benefit:** Prevents missed maintenance that could lead to breakdowns, ensures vehicles stay in optimal condition, maximizes rental availability
- **Primary User:** Fleet Owner Frank
- **Lifecycle Operations:**
  - **Create:** System automatically generates alerts when vehicle mileage approaches maintenance threshold
  - **View:** See all active alerts, upcoming maintenance, and alert details
  - **Edit:** Not allowed - alerts are system-generated based on rules
  - **Delete:** Dismiss alerts when maintenance is completed (automatically linked to maintenance records)
  - **List/Search:** View all active alerts, filter by vehicle or urgency, see upcoming maintenance calendar
  - **Additional:**
    - Configure maintenance schedules per make/model
    - Set custom alert thresholds (e.g., alert 500 miles before due)
    - Snooze alerts with reason
    - View alert history
- **Acceptance Criteria:**
  - [ ] Given vehicle mileage is updated, when mileage reaches threshold for scheduled maintenance, then alert is automatically generated
  - [ ] Given alert exists, when user views it, then they see vehicle details, maintenance type due, current mileage, and due mileage
  - [ ] Given maintenance is completed, when user logs the maintenance event, then associated alert is automatically dismissed
  - [ ] Users can view all active alerts sorted by urgency (overdue, due soon, upcoming)
  - [ ] Users can configure maintenance schedules for different make/model combinations
  - [ ] Users can set custom alert thresholds (e.g., warn 500 miles before due)
  - [ ] System displays upcoming maintenance calendar view

**FR-004: Usage & Earnings Tracking**
- **Description:** System to manually input and track vehicle usage data and rental earnings from Turo, including rental days, miles driven by renters, and income received per vehicle
- **Entity Type:** Financial
- **User Benefit:** Provides accurate income tracking per vehicle, enables ROI calculation, helps identify most profitable vehicles
- **Primary User:** Fleet Owner Frank
- **Lifecycle Operations:**
  - **Create:** Input usage/earnings entry with date range, rental days, miles driven, gross earnings, and Turo fees
  - **View:** See usage/earnings details and associated vehicle
  - **Edit:** Not allowed - maintains accurate financial audit trail
  - **Delete:** Not allowed - financial records must be preserved for accuracy
  - **List/Search:** View all usage/earnings entries per vehicle or across fleet, filter by date range, search by amount
  - **Additional:**
    - Export financial data for tax purposes
    - Bulk import from Turo reports (CSV)
    - View monthly/yearly summaries per vehicle
- **Acceptance Criteria:**
  - [ ] Given user has Turo earnings data, when they input date range, rental days, miles, gross earnings, and fees, then usage/earnings entry is created and linked to vehicle
  - [ ] Given usage/earnings entry exists, when user views it, then they see all financial details and calculated net earnings
  - [ ] Given usage/earnings entries exist, when user attempts to edit, then system prevents editing to maintain financial accuracy
  - [ ] Given usage/earnings entries exist, when user attempts to delete, then system prevents deletion to preserve financial records
  - [ ] Users can search/filter usage/earnings by vehicle, date range, or amount
  - [ ] Users can export financial data in CSV format for tax purposes
  - [ ] Users can bulk import usage/earnings data from Turo CSV reports
  - [ ] System displays monthly and yearly earning summaries per vehicle

**FR-005: ROI Calculation & Tracking**
- **Description:** Automated calculation system that computes return on investment for each vehicle based on purchase price, total maintenance costs, total earnings, and time owned
- **Entity Type:** System Data (calculated from other data)
- **User Benefit:** Provides clear visibility into which vehicles are most profitable, helps make informed decisions about fleet composition
- **Primary User:** Fleet Owner Frank
- **Lifecycle Operations:**
  - **Create:** System automatically calculates ROI when vehicle has earnings and cost data
  - **View:** See ROI metrics including total invested, total earned, net profit, ROI percentage, and time to break even
  - **Edit:** Not allowed - ROI is calculated from source data
  - **Delete:** Not allowed - ROI is derived data
  - **List/Search:** Compare ROI across all vehicles, filter by profitability, sort by ROI percentage
  - **Additional:**
    - Export ROI reports
    - View ROI trends over time
    - Compare vehicles side-by-side
- **Acceptance Criteria:**
  - [ ] Given vehicle has purchase price, maintenance costs, and earnings data, when user views vehicle, then system displays calculated ROI metrics
  - [ ] Given multiple vehicles exist, when user views fleet overview, then they see ROI comparison across all vehicles
  - [ ] Users can view detailed ROI breakdown showing: purchase price, total maintenance costs, total earnings, net profit, ROI percentage, and months to break even
  - [ ] Users can sort vehicles by ROI percentage to identify most/least profitable
  - [ ] Users can export ROI reports for all vehicles
  - [ ] System displays ROI trends over time (monthly/yearly)
  - [ ] Users can compare ROI metrics between vehicles side-by-side

### 2.2 Essential Market Features

**FR-006: User Authentication**
- **Description:** Secure user login and session management for fleet owner
- **Entity Type:** Configuration/System
- **User Benefit:** Protects sensitive vehicle and financial data, provides personalized experience
- **Primary User:** Fleet Owner Frank
- **Lifecycle Operations:**
  - **Create:** Register new account with email and password
  - **View:** View profile information and account settings
  - **Edit:** Update email, password, and notification preferences
  - **Delete:** Account deletion option with data export
  - **Additional:** Password reset, session management
- **Acceptance Criteria:**
  - [ ] Given valid credentials, when user logs in, then access is granted to fleet dashboard
  - [ ] Given invalid credentials, when user attempts login, then access is denied with clear error message
  - [ ] Users can reset forgotten passwords via email
  - [ ] Users can update their profile information and notification preferences
  - [ ] Users can delete their account with confirmation and data export option

## 3. USER WORKFLOWS

### 3.1 Primary Workflow: Complete Fleet Management Cycle

**Trigger:** Fleet owner needs to manage their Turo rental fleet
**Outcome:** All vehicles tracked, maintenance current, earnings recorded, ROI visible

**Steps:**
1. User logs into fleet management system
2. System displays dashboard with fleet overview, active maintenance alerts, and ROI summary
3. User sees alert that Vehicle A is due for oil change in 200 miles
4. User clicks on Vehicle A to view details
5. System displays vehicle information, maintenance history, usage data, and current ROI
6. User updates current mileage to 45,800 miles
7. System recalculates maintenance alerts and shows oil change now overdue
8. User takes vehicle for oil change service
9. User returns and logs maintenance: "Oil Change, $65, 45,850 miles, Quick Lube Center"
10. System records maintenance, dismisses alert, updates vehicle maintenance history
11. User inputs weekly Turo earnings: "7 rental days, 450 miles, $840 gross, $168 Turo fees"
12. System records earnings, updates vehicle ROI calculation
13. User views updated ROI showing net profit and ROI percentage
14. System displays updated fleet dashboard with current status

**Alternative Paths:**
- If user adds new vehicle, system prompts for make/model to set up maintenance schedule
- If maintenance is overdue by significant margin, system highlights alert as urgent
- If vehicle has negative ROI, system flags for review

### 3.2 Entity Management Workflows

**Vehicle Management Workflow**

**Create Vehicle:**
1. User navigates to fleet dashboard
2. User clicks "Add New Vehicle"
3. User fills in: Make, Model, Year, VIN, Purchase Price, Purchase Date, Initial Mileage
4. User saves vehicle
5. System creates vehicle record, sets up maintenance schedule based on make/model, confirms creation

**Edit Vehicle:**
1. User locates vehicle in fleet list
2. User clicks on vehicle to view details
3. User clicks "Edit Vehicle" button
4. User modifies information (current mileage, status, notes)
5. User saves changes
6. System updates vehicle record, recalculates maintenance alerts if mileage changed, confirms update

**Delete Vehicle:**
1. User locates vehicle to remove
2. User clicks "Delete Vehicle" option
3. System asks: "Delete or Archive? Archiving preserves all historical data."
4. User selects Archive (recommended) or Delete
5. System removes vehicle from active fleet, preserves data if archived, confirms action

**Search/Filter Vehicles:**
1. User navigates to fleet list view
2. User enters search criteria (VIN, make, model) or applies filters (status, make, model)
3. System displays matching vehicles
4. User can sort results by purchase date, ROI, or maintenance status

**Maintenance Event Management Workflow**

**Create Maintenance Event:**
1. User navigates to vehicle detail page or maintenance log
2. User clicks "Log Maintenance"
3. User fills in: Service Type, Date, Mileage, Cost, Service Provider, Notes
4. User optionally attaches receipt photo
5. User saves maintenance record
6. System creates maintenance event, links to vehicle, dismisses related alert if exists, updates maintenance history, confirms creation

**Edit Maintenance Event:**
1. User locates maintenance record in vehicle history
2. User clicks "Edit" on maintenance record
3. User modifies information (cost, notes, date)
4. User saves changes
5. System updates maintenance record, recalculates vehicle total maintenance costs, confirms update

**Delete Maintenance Event:**
1. User locates incorrect maintenance record
2. User clicks "Delete" option
3. System asks for confirmation: "Delete this maintenance record? This will affect cost calculations."
4. User confirms deletion
5. System removes maintenance record, recalculates vehicle costs, confirms deletion

**Search/Filter Maintenance:**
1. User navigates to maintenance history (fleet-wide or per vehicle)
2. User enters search criteria (service provider, service type) or applies filters (date range, cost range, vehicle)
3. System displays matching maintenance records
4. User can sort results by date, cost, or vehicle

**Usage & Earnings Management Workflow**

**Create Usage/Earnings Entry:**
1. User navigates to vehicle detail page or earnings log
2. User clicks "Add Earnings"
3. User fills in: Date Range, Rental Days, Miles Driven, Gross Earnings, Turo Fees
4. User saves entry
5. System creates earnings record, calculates net earnings, updates vehicle ROI, confirms creation

**View Usage/Earnings:**
1. User navigates to vehicle detail page
2. User clicks "Earnings History" tab
3. System displays all earnings entries with totals
4. User can view monthly/yearly summaries

**Search/Filter Earnings:**
1. User navigates to earnings view (fleet-wide or per vehicle)
2. User applies filters (date