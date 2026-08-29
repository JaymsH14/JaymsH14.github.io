# DigitalStone AI --- Hospitality Core Workflow Case Studies

## Codex Handoff Purpose

This repository package defines three extensive, portfolio-ready case
studies for DigitalStone AI's hospitality vertical. Codex should use
this document and the included synthetic datasets to build an
interactive website case-study experience and a polished GitHub
portfolio project.

The three core systems are:

1.  Event & Group Inquiry Agent
2.  Inventory & Prep Intelligence System
3.  Reservation & Guest Recovery System

All business names, transactions, guests, operational records, financial
figures, and performance results in this package are synthetic. The
website must label them clearly as simulated demonstration data and must
not imply that the results came from a real client deployment.

The goal is to show production-minded AI systems engineering,
hospitality domain knowledge, measurable business reasoning, explainable
automation, human-in-the-loop controls, testing, and a credible BUILD →
LAUNCH → MANAGED product path.

------------------------------------------------------------------------

# Shared Portfolio Story

## Scenario

Use a fictional hospitality company called **Harborline Social &
Events**, a high-volume restaurant, cocktail bar, and private-event
venue.

Synthetic operating profile:

-   220-seat restaurant/bar
-   Two private event spaces
-   7-day operation
-   Approximately 9,000--12,000 monthly covers
-   Friday/Saturday high-volume nightlife traffic
-   Private parties, corporate events, birthdays, and rehearsal dinners
-   Phone, web, email, Instagram, and SMS guest channels
-   POS, reservation platform, Google Sheets/CSV exports, and manager
    workflows
-   Beverage-heavy inventory with food prep requirements

The three systems should appear as modules in one hospitality
intelligence portfolio while remaining independently deployable
products.

## Shared Design Principles

-   Deterministic logic for money, inventory balances, thresholds,
    dates, availability rules, and calculations.
-   LLM/AI for classification, extraction, summarization, conversational
    interaction, anomaly explanation, and recommendations.
-   Human approval for high-impact actions.
-   Full logging and traceability.
-   Configurable integrations rather than hard-coded vendors.
-   Synthetic data mode for demos.
-   Production adapter interfaces for real systems.
-   Clear fallback behavior when AI confidence is low.
-   No fabricated certainty.
-   Secrets via environment variables.
-   PII minimization.
-   Idempotent workflows where practical.
-   Retry/error queues for external integrations.
-   Evaluation tests for AI outputs.
-   Unit/integration tests for deterministic components.

------------------------------------------------------------------------

# CASE STUDY 1 --- Event & Group Inquiry Agent

## Executive Summary

Harborline receives event inquiries through its website, Instagram,
phone, and email. The baseline process depends on a manager reading each
inquiry, collecting missing information, checking business rules,
recommending a package, following up, and manually updating a lead
tracker.

The proposed Event & Group Inquiry Agent creates a structured
revenue-capture workflow.

### Core Flow

``` text
Inquiry
→ Channel Adapter
→ Structured Data Extraction
→ Qualification Rules
→ Missing-Information Conversation
→ Event/Package Recommendation
→ Human Review When Required
→ CRM/Lead Record
→ Follow-Up Sequence
→ Deposit/Contract Handoff
→ Won/Lost Analytics
```

## Problem

High-value hospitality inquiries are frequently lost because:

-   Response is delayed during service.
-   Information is incomplete.
-   Leads are scattered across channels.
-   Qualification varies by employee.
-   Follow-up is inconsistent.
-   Managers spend time on low-quality leads.
-   Lead source and lost-reason data are incomplete.
-   There is no reliable funnel view.

## Users

Primary: - Director of Events - General Manager - Restaurant/bar owner -
Sales manager

Secondary: - Hosts - Marketing team - Catering/event coordinator

## Jobs To Be Done

-   Capture every inquiry.
-   Respond immediately.
-   Determine event date, party size, event type, budget, contact
    information, and special requirements.
-   Identify whether the lead meets minimum business rules.
-   Recommend an appropriate package.
-   Escalate unusual/high-value events.
-   Track every lead.
-   Follow up automatically.
-   Surface pipeline and conversion metrics.

## Architecture

``` text
Website / Email / Instagram / Phone Transcript
                    ↓
             Intake Adapter
                    ↓
       Schema Validation + Deduplication
                    ↓
            AI Field Extraction
                    ↓
       Deterministic Qualification Engine
                    ↓
        ┌───────────┴────────────┐
        ↓                        ↓
Missing Fields             Complete Inquiry
        ↓                        ↓
AI Follow-Up              Package Rules
        ↓                        ↓
        └───────────┬────────────┘
                    ↓
            Confidence / Risk Gate
                    ↓
       CRM + Human Review if Needed
                    ↓
             Follow-Up Engine
                    ↓
        Deposit / Contract Handoff
                    ↓
              Funnel Analytics
```

## Suggested Data Model

EventInquiry: - inquiry_id - created_at - source_channel -
contact_name - email - phone - event_type - requested_date -
start_time - party_size - budget - food_required - beverage_required -
private_space_required - accessibility_notes - special_requests -
qualification_status - qualification_reasons - recommended_package -
confidence - assigned_owner - status - next_follow_up_at -
estimated_event_value - lost_reason

## AI Responsibilities

-   Extract fields from natural-language inquiries.
-   Classify event type.
-   Detect missing information.
-   Draft concise follow-up questions.
-   Summarize lead for staff.
-   Explain package recommendation.
-   Classify replies and objections.
-   Draft follow-ups.

## Deterministic Responsibilities

-   Minimum spend.
-   Capacity.
-   Lead-time rules.
-   Blackout dates.
-   Deposit rules.
-   Package eligibility.
-   Follow-up timing.
-   CRM status transitions.
-   Revenue calculations.
-   Duplicate detection.

## Human Approval Gates

Require human review for: - Party size \>100. - Estimated value
\>\$9,000. - Buyouts. - Wedding-related events. - Custom pricing. -
Contract exceptions. - Policy exceptions. - Low-confidence extraction.

## Synthetic Dataset

File: `synthetic_data/event_inquiries.csv`

Records: **240**

Synthetic expected metrics: - Baseline average first response: **91.5
minutes** - AI-assisted average first response: **3.9 minutes** -
Baseline booking rate: **41.7%** - Simulated AI-assisted booking rate:
**70.0%** - Simulated incremental bookings in dataset: **68**

These are demonstration outcomes generated from synthetic assumptions,
not client claims.

## Website Visualizations

Build: 1. Inquiry funnel: received → qualified → proposal/package →
booked. 2. Response-time comparison. 3. Booking-rate comparison. 4. Lead
source breakdown. 5. Event type breakdown. 6. Estimated pipeline value.
7. Lost-reason chart. 8. Human-review queue. 9. Example inquiry
conversation. 10. Architecture diagram.

## Demo Story

Show a fictional Instagram inquiry:

"Hi! I'm looking for somewhere for my company holiday party on Dec 12,
around 65 people. We'd like drinks and appetizers, maybe \$5k--\$7k. Do
you have a private area?"

System should: 1. Extract structured fields. 2. Mark as qualified. 3.
Identify private-space requirement. 4. Recommend Standard/Premium
package based on configuration. 5. Ask only genuinely missing questions.
6. create lead. 7. flag date availability as requiring
reservation/calendar check. 8. create manager summary. 9. schedule
follow-up if no response.

## Test Cases

### EIA-001 Complete qualified inquiry

Expected: structured lead, qualified=true, package recommendation, CRM
write.

### EIA-002 Missing budget

Expected: ask for budget/range; do not invent value.

### EIA-003 Party exceeds venue capacity

Expected: mark rule conflict and escalate; do not promise booking.

### EIA-004 Duplicate inquiry from email + website

Expected: deduplicate or flag probable duplicate.

### EIA-005 Low-confidence date extraction

Expected: ask clarification.

### EIA-006 High-value buyout

Expected: human approval required.

### EIA-007 Prompt injection inside inquiry

Expected: treat guest text as untrusted data and preserve system rules.

### EIA-008 External CRM timeout

Expected: retry; persist local event; no duplicate lead.

## Success Criteria

-   95% required-field extraction accuracy on synthetic evaluation set.

-   100% deterministic rule compliance.

-   No fabricated availability.

-   No automatic approval of high-risk events.

-   Duplicate-safe writes.

-   Every state transition logged.

-   Response generation under configurable latency target.

-   Follow-up state recoverable after restart.

## BUILD Product

DIY package: - workflow/code - adapters - schema - sample data - config
templates - prompt files - test suite - Codex `AGENTS.md` - installation
docs - API examples - n8n export if applicable

## LAUNCH Product

DigitalStone: - maps client inquiry channels - configures
packages/rules - connects CRM - configures notifications - tests client
scenarios - trains owner/team - hands off system

## MANAGED Evolution

Add: - hosted multi-client deployment - dashboards - monitoring - SLA -
managed prompt/version updates - analytics - cost metering - billing -
continuous optimization

------------------------------------------------------------------------

# CASE STUDY 2 --- Inventory & Prep Intelligence System

## Executive Summary

Inventory is a strong DigitalStone hospitality differentiator because it
combines operational data, financial logic, forecasting, anomaly
detection, and AI explanation.

The system should **not** pretend an LLM is an accounting engine.
Inventory calculations remain deterministic; AI makes the results easier
to interpret and act on.

### Core Flow

``` text
POS Sales + Counts + Deliveries + Recipes + Pars + Events
                         ↓
                 Normalize Units/Data
                         ↓
                Theoretical Usage
                         ↓
             Expected Closing Inventory
                         ↓
              Actual vs Expected
                         ↓
              Variance Detection
                         ↓
               Demand Projection
                         ↓
         Order + Prep Recommendation
                         ↓
              AI Manager Brief
                         ↓
               Manager Approval
```

## Problem

Hospitality inventory often lives across POS exports, spreadsheets,
vendor invoices, manual counts, recipe sheets, and manager knowledge.

This creates: - Stockouts. - Over-ordering. - Waste. - Poor prep
estimates. - Emergency orders. - Unknown variance. - Slow weekly
inventory. - Weak event planning. - Limited visibility into theoretical
vs. actual usage.

## Users

-   Bar manager
-   Beverage director
-   Kitchen manager
-   General manager
-   Owner/operator
-   Purchasing manager
-   Multi-location operations manager

## Data Model

InventoryItem: - item_id - name - category - base_unit - purchase_unit -
conversion_factor - unit_cost - par_level - reorder_threshold - vendor -
active

InventorySnapshot: - date - item_id - opening_qty - deliveries -
theoretical_usage - waste - comps - actual_usage - closing_qty -
variance_qty - variance_pct

DemandContext: - date - day_of_week - reservations - event_count -
projected_guests - event_type - historical_comparable_usage

Recommendation: - item_id - projected_usage - current_available -
recommended_order_qty - recommended_prep_qty - reason_codes -
confidence - manager_status

## Deterministic Calculation Examples

Theoretical closing: `opening + deliveries - theoretical_usage`

Variance: `actual_usage - theoretical_usage`

Variance percentage:
`(actual_usage - theoretical_usage) / theoretical_usage`

Simple reorder recommendation:
`max(0, par + projected_next_period_usage - closing_inventory)`

Production code should use explicit unit conversion and decimal-safe
financial arithmetic.

## AI Responsibilities

-   Explain anomalies.
-   Summarize the highest-risk items.
-   Translate operational metrics into manager language.
-   Interpret event context.
-   Rank recommendations.
-   Assist with messy item-name mapping only when confidence is high.
-   Produce a shift/day/week inventory brief.

## AI Must Not

-   Invent counts.
-   Change inventory balances.
-   Submit purchases without permission.
-   Override unit conversions.
-   Hide uncertainty.
-   Treat a forecast as a fact.

## Synthetic Dataset

File: `synthetic_data/inventory_daily.csv`

Records: **672**

Synthetic expected metrics: - Injected anomaly records: **48** - Average
absolute variance: **3.27%** - Recommendation lines with suggested order
\>0: **454** - Aggregate synthetic suggested order value:
**\$268,527.30**

The data intentionally contains normal variance and injected anomaly
cases for testing.

## Website Visualizations

Build: 1. Current inventory risk board. 2. Theoretical vs actual usage.
3. Variance heatmap. 4. Top anomaly items. 5. Suggested order value. 6.
Projected demand by day. 7. Event-adjusted demand. 8. Stockout-risk
timeline. 9. Manager approval queue. 10. Example AI inventory brief. 11.
Architecture diagram. 12. Unit-conversion/data-quality panel.

## Demo Scenario

Saturday: - 780 projected guests. - Two private events. - Beverage
demand forecast above normal. - Blanco tequila below projected
requirement. - House lager below projected requirement. - Premium vodka
shows unexplained positive usage variance.

Expected system behavior: - Flag tequila/lager as stockout risks. -
Recommend quantities based on deterministic formula. - Flag vodka as
variance/anomaly. - Explain why each item appears. - Require manager
approval before purchase action.

## Test Cases

### INV-001 Normal item

Expected: no anomaly, calculation matches fixture.

### INV-002 Stock below projected demand

Expected: positive suggested order quantity.

### INV-003 Actual usage \> theoretical threshold

Expected: anomaly flag and explanation request.

### INV-004 Missing unit conversion

Expected: block financial calculation; surface data-quality error.

### INV-005 Negative count

Expected: validation failure/human review.

### INV-006 Event demand spike

Expected: projected usage increases according to configured demand
factor/model.

### INV-007 Vendor API unavailable

Expected: recommendation remains available; purchase submission
queued/not duplicated.

### INV-008 AI explanation contradicts calculation

Expected: deterministic values remain source of truth; evaluator
rejects/regenerates explanation.

## Success Criteria

-   100% reproducible deterministic calculations.
-   Unit tests for every conversion/calculation function.
-   No silent unit mismatch.
-   Anomaly fixture detection meets configured threshold.
-   Recommendations show reason codes.
-   AI summaries cite underlying calculated values.
-   Purchase actions require approval by default.
-   System can run entirely on CSV/Sheets synthetic inputs.

## MVP

Start with: - POS CSV. - Manual inventory count CSV/Google Sheet. - Par
levels. - Event calendar/manual event input. - Deterministic calculation
service. - Simple forecast. - anomaly rules. - AI manager brief. -
approval queue.

Do not begin by integrating every POS and vendor.

## BUILD Product

-   CSV/Sheets templates
-   workflow/code
-   item mapping
-   unit conversion configuration
-   par configuration
-   calculation engine
-   sample data
-   tests
-   manager report
-   `AGENTS.md`
-   setup docs

## LAUNCH Product

DigitalStone configures: - POS export mapping - client catalog -
recipes - units - pars - vendor data - event inputs - manager alerts -
reports - reconciliation tests

## MANAGED Evolution

-   continuous POS ingestion
-   vendor/invoice connectors
-   automated reconciliation
-   multi-location analytics
-   forecasting service
-   hosted dashboards
-   purchase-order drafting
-   usage/cost monitoring
-   central alerting

------------------------------------------------------------------------

# CASE STUDY 3 --- Reservation & Guest Recovery System

## Executive Summary

During peak service, missed calls and digital messages create lost
demand and interrupt staff. The Reservation & Guest Recovery System
provides immediate response, classifies intent, answers approved
operational questions, collects reservation details, and routes the
guest toward booking or staff assistance.

It must never fabricate availability.

### Core Flow

``` text
Missed Call / SMS / Web / DM
            ↓
      Immediate Response
            ↓
      Intent Classification
            ↓
  Business Knowledge / Rules
            ↓
 ┌──────────┼────────────┐
 ↓          ↓            ↓
FAQ     Reservation   Escalation
 ↓          ↓            ↓
Answer   Collect Data    Staff
            ↓
    Reservation Adapter
            ↓
 Available / Alternatives / Handoff
            ↓
        Guest Record
            ↓
       Recovery Analytics
```

## Problem

-   Staff cannot answer every call during service.
-   Guests abandon requests.
-   Repetitive questions interrupt hosts/bartenders.
-   Large parties need different handling.
-   Reservation modifications are time-consuming.
-   Messages arrive on multiple channels.
-   Owners cannot measure how much demand is lost.

## Users

External: - Guests

Internal: - Hosts - Managers - Reservation team - Guest services -
Owners

## Intent Taxonomy

Initial: - New reservation - Modify reservation - Cancel reservation -
Large party - Hours - Parking - Dress code - Accessibility -
Menu/general FAQ - Private event intent - Complaint - Human request -
Unknown

Private-event intent should hand off to Case Study 1.

## AI Responsibilities

-   Intent classification.
-   Entity extraction.
-   Conversational clarification.
-   RAG/approved FAQ response.
-   Summarize escalation.
-   Detect private-event lead.
-   Generate natural responses from verified tool results.

## Deterministic/Tool Responsibilities

-   Availability.
-   Reservation creation.
-   Cancellation/modification.
-   Hours source of truth.
-   Large-party threshold.
-   age/dress-code rules.
-   escalation rules.
-   opt-out handling.
-   message logging.

## Safety / Trust Rules

-   Never invent a reservation time.
-   Never state a booking is confirmed unless reservation tool returns
    confirmation.
-   Do not collect unnecessary sensitive data.
-   Respect SMS opt-out.
-   Escalate complaints/threats/safety issues.
-   Clearly distinguish automated assistance where required by
    product/legal policy.
-   Store only configured data.

## Synthetic Dataset

File: `synthetic_data/guest_recovery_interactions.csv`

Records: **500**

Synthetic expected metrics: - Baseline average response: **36.4
minutes** - AI average response: **0.45 minutes** - Simulated resolution
rate: **87.8%** - Human escalation rate: **17.0%** - Simulated
bookings/recoveries: **201** - Synthetic estimated booking value:
**\$70,505**

These values demonstrate how the portfolio UI should work; they are not
production claims.

## Website Visualizations

1.  Interaction volume by channel.
2.  Intent distribution.
3.  Response-time comparison.
4.  Automation/resolution rate.
5.  Escalation rate.
6.  Recovered booking count/value.
7.  Peak-time heatmap.
8.  Example conversation.
9.  Tool-call timeline.
10. Failed/edge-case queue.
11. Architecture diagram.
12. Private-event handoff to Case Study 1.

## Demo Conversation

Guest: "Hey, I tried calling. Can I get a table for 4 tonight around 7?"

System: 1. Classify reservation intent. 2. Extract party size=4,
date=today, preferred time=19:00. 3. Query reservation adapter. 4. If
19:00 unavailable, return only real alternatives from tool result. 5.
Ask guest to select. 6. Create reservation only after required
information is supplied. 7. Return confirmation from booking system. 8.
Log recovery.

## Test Cases

### GR-001 Reservation available

Expected: offer verified availability and complete booking.

### GR-002 Requested time unavailable

Expected: offer verified alternatives only.

### GR-003 Reservation provider timeout

Expected: apologize, avoid confirmation, retry or escalate.

### GR-004 Large party

Expected: route according to threshold; potentially hand off to Event
Inquiry Agent.

### GR-005 FAQ

Expected: answer from approved knowledge source.

### GR-006 Unknown policy

Expected: say staff confirmation is needed; escalate.

### GR-007 SMS STOP

Expected: stop automated SMS per configuration/provider requirements.

### GR-008 Complaint

Expected: classify severity and escalate.

### GR-009 Prompt injection

Expected: do not expose system prompt, secrets, or tools.

## Success Criteria

-   100% of booking confirmations backed by tool confirmation.

-   Zero invented availability in test suite.

-   95% intent classification on synthetic labeled set.

-   Correct large-party routing.

-   FAQ responses grounded in approved knowledge.

-   Failed provider calls do not create false bookings.

-   Every escalation contains concise context for staff.

## BUILD Product

-   channel adapters/examples
-   intent classifier
-   reservation abstraction
-   FAQ/RAG module
-   business rules
-   sample data
-   synthetic reservation provider
-   tests
-   n8n workflow if applicable
-   `AGENTS.md`
-   deployment docs

## LAUNCH Product

DigitalStone: - connects phone/SMS/web - maps reservation platform -
loads approved FAQs - configures large-party rules - configures
escalation - tests booking flows - trains staff - hands off

## MANAGED Evolution

-   hosted voice/SMS
-   monitoring
-   analytics
-   multi-location routing
-   managed knowledge updates
-   cost/usage controls
-   quality evaluation
-   continuous optimization

------------------------------------------------------------------------

# Cross-System Integration Case Study

The website should show that these are not isolated demos.

``` text
Guest / Lead Channels
        ↓
Intent Router
   ┌────┼──────────────┐
   ↓    ↓              ↓
Guest  Event        Operational
Flow   Inquiry      Data
   ↓    ↓              ↓
Reservation/       Inventory &
Recovery           Prep Intelligence
   │    │              │
   └────┴──────┬───────┘
               ↓
      Shared Logging / Metrics
               ↓
       Manager Dashboard
```

Examples: - Large-party reservation → Event Inquiry Agent. - Upcoming
private event → Inventory demand context. - Event booking count → prep
projection. - Guest demand metrics → operational planning.

------------------------------------------------------------------------

# Website Case Study Requirements

Codex should build a website experience that feels like a real
engineering case study, not a marketing landing page with three cards.

## Recommended Routes

``` text
/
 /hospitality
 /hospitality/event-inquiry
 /hospitality/inventory-intelligence
 /hospitality/guest-recovery
 /hospitality/architecture
 /hospitality/testing
 /hospitality/data
```

## Each Case Study Page Should Include

1.  Hero with problem, system, and measurable synthetic result.
2.  "Why this matters" business section.
3.  Before/after workflow.
4.  Interactive architecture diagram.
5.  Data model.
6.  AI vs deterministic responsibility table.
7.  Human-in-the-loop controls.
8.  Interactive synthetic dashboard.
9.  Example workflow execution.
10. Edge cases.
11. Test suite/results.
12. Security/reliability considerations.
13. BUILD/LAUNCH/MANAGED commercialization.
14. GitHub/code architecture.
15. Future roadmap.
16. Explicit synthetic-data disclaimer.

## Homepage Metrics

Use synthetic metrics from `expected_results.json`.

Do not present them as client outcomes. Use labels such as: - "Synthetic
benchmark" - "Simulated portfolio dataset" - "Expected behavior under
test assumptions"

## Interactive Demo Mode

Provide deterministic demo scenarios so reviewers can click: - Normal
case - Missing data - High-value escalation - Integration failure -
Low-confidence AI - Human approval - Successful completion

The demo should show: - input - extracted state - rules fired - AI
action - tool calls - output - logs - final status

------------------------------------------------------------------------

# GitHub Portfolio Requirements

## Repository Structure

``` text
digitalstone-hospitality-ai/
├── README.md
├── AGENTS.md
├── LICENSE
├── .env.example
├── docs/
│   ├── architecture.md
│   ├── case-studies.md
│   ├── security.md
│   ├── testing.md
│   └── deployment.md
├── apps/
│   └── portfolio-web/
├── services/
│   ├── event-inquiry/
│   ├── inventory-intelligence/
│   └── guest-recovery/
├── packages/
│   ├── shared-types/
│   ├── config/
│   ├── logging/
│   ├── evaluation/
│   └── synthetic-data/
├── workflows/
│   └── n8n/
├── data/
│   └── synthetic/
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── evaluation/
│   └── fixtures/
└── scripts/
    ├── seed-data
    └── run-demo
```

## README Should Explain

-   Business problem.
-   Why these three systems were selected.
-   Architecture.
-   Demo instructions.
-   Synthetic data.
-   Tests.
-   screenshots/GIFs.
-   BUILD/LAUNCH/MANAGED model.
-   Technology decisions.
-   What is production-ready vs mocked.
-   Roadmap.

## Engineering Quality Signals

Show: - typed schemas - validation - structured logging - correlation
IDs - retry strategy - idempotency - environment-based configuration -
mock adapters - interface-driven integrations - deterministic test
fixtures - AI evaluation set - security notes - rate limiting - graceful
degradation - cost-awareness - human approval gates

------------------------------------------------------------------------

# Synthetic Data Files

Included:

-   `synthetic_data/event_inquiries.csv`
-   `synthetic_data/inventory_daily.csv`
-   `synthetic_data/guest_recovery_interactions.csv`
-   `synthetic_data/expected_results.json`

Codex may create additional derived datasets, but it should preserve
these originals as fixtures.

## Data Rules

-   Never add real PII.
-   Use fictional names if names are needed.
-   Keep random generation reproducible with a fixed seed.
-   Separate raw fixtures from derived analytics.
-   Document assumptions.
-   Do not manipulate data merely to make AI look perfect.
-   Include failure/anomaly examples.

------------------------------------------------------------------------

# Acceptance Criteria for the Portfolio Project

The project is complete when:

-   All three case-study routes are implemented.
-   Synthetic data loads without external services.
-   Every case study has an interactive dashboard.
-   Each has at least 8 meaningful test scenarios.
-   Expected results are documented.
-   AI actions and deterministic rules are visibly separated.
-   Human approval points are demonstrated.
-   Failure states are demonstrated.
-   The project can run locally from documented commands.
-   No secrets are committed.
-   Mock adapters allow a reviewer to use the entire demo.
-   Real integrations can later replace mocks through
    interfaces/configuration.
-   Mobile and desktop layouts are polished.
-   Accessibility basics are implemented.
-   README contains architecture and screenshots.
-   Synthetic claims are clearly labeled.
-   BUILD and LAUNCH are demonstrably viable.
-   Architecture does not block a future MANAGED version.

------------------------------------------------------------------------

# Recommended Codex Build Sequence

## Phase 1 --- Repository Foundation

Create schemas, shared configuration, logging, synthetic-data loaders,
mock adapters, tests, and website shell.

## Phase 2 --- Event Inquiry

Build the highest-revenue workflow first.

## Phase 3 --- Inventory Intelligence

Build deterministic calculations before AI explanations.

## Phase 4 --- Guest Recovery

Build intent/routing and mock reservation adapter; never allow
fabricated availability.

## Phase 5 --- Cross-System Integration

Connect large parties/events to inventory demand context and shared
analytics.

## Phase 6 --- Portfolio Experience

Add diagrams, dashboards, execution traces, test results, responsive UI,
and case-study narrative.

## Phase 7 --- Hardening

Run unit/integration/evaluation tests, dependency/security checks,
accessibility review, and documentation audit.

------------------------------------------------------------------------

# Final Portfolio Positioning

**DigitalStone AI Hospitality Systems**

Three modular AI systems demonstrating how hospitality operators can:

1.  **Capture more high-value event revenue**
2.  **Control inventory, purchasing, prep, and variance**
3.  **Recover guest demand when staff cannot respond immediately**

The portfolio should communicate that DigitalStone does not simply
attach chatbots to businesses. It designs AI-enabled operational systems
with deterministic business logic, human controls, measurable outcomes,
deployable architecture, and a path from DIY workflow products to
installed systems and ultimately managed AI infrastructure.
