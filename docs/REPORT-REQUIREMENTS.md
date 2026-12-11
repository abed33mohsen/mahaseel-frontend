# Mahaseel — Requirements and Use Cases

Working draft for Chapter 2 of the FYP I report. Prepared on 11 December 2026 from the supplied report and the current implementation. This is repository documentation for integration into the report; it does not replace the original Word file.

## Scope and terminology

Mahaseel supports fixed-price purchase requests and live agricultural auctions. The report uses **Seller** for the application role named **merchant**. A visitor is an unauthenticated actor, not a stored account role. Registered roles are buyer, merchant, and admin. A buyer can request merchant promotion; seller access depends on approval. Farms require administrative approval before their products can participate in trading.

The assessed FYP I scope includes browsing, account access, merchant and farm approval, product management, fixed-price orders, bidding, simulated payment, delivery status tracking, and receipt confirmation. Simulated payment demonstrates the workflow and does not charge real money. Real payment deployment, automated logistics, and advanced financial reporting remain outside the assessed scope. Existing supporting wallet/report modules should not be described as newly required FYP I deliverables.

## 2.1 Functional Requirements

FR-01 through FR-22 retain the numbering in the supplied report. Additional requirements make existing approval and demonstration steps explicit.

| ID | Actor | Requirement |
| --- | --- | --- |
| FR-01 | Visitor | Browse publicly available agricultural products from eligible farms. |
| FR-02 | Visitor | Search and filter marketplace products. |
| FR-03 | Visitor | View product information, images, quantities, prices, and sale method. |
| FR-04 | Visitor | Register an account and complete email verification. |
| FR-05 | Buyer / Seller / Administrator | Sign in using valid credentials and access the permitted workspace. |
| FR-06 | Buyer / Seller | View and update permitted personal profile information. |
| FR-07 | Authenticated user | Log out of the application. |
| FR-08 | Seller | Create agricultural product listings linked to an eligible owned farm. |
| FR-09 | Seller | Update owned product information subject to trading restrictions. |
| FR-10 | Seller | Remove owned listings subject to trading restrictions. |
| FR-11 | Seller | Specify fixed prices, units, and available quantities. |
| FR-12 | Seller | Publish auction listings with a starting price and closing time and review their bids. |
| FR-13 | Seller | View purchase requests for the seller's products. |
| FR-14 | Seller | Accept or reject an eligible pending purchase request. |
| FR-15 | Seller | Update delivery status after successful payment, following permitted transitions. |
| FR-16 | Buyer | Submit a fixed-price purchase request with a valid available quantity. |
| FR-17 | Buyer | View the buyer's own orders and their payment and delivery states. |
| FR-18 | Visitor / Buyer | Browse available auction products and view auction details. |
| FR-19 | Buyer | Submit a valid bid before an eligible auction closes. |
| FR-20 | Connected auction viewer | Receive live auction price updates without manually reloading the page. |
| FR-21 | Buyer / Seller | View auction closure information and the associated order where authorized. |
| FR-22 | Buyer | Confirm receipt of a paid order marked delivered, completing the order. |
| FR-23 | Buyer | Request promotion to seller status. |
| FR-24 | Administrator | Approve or reject merchant promotion requests. |
| FR-25 | Seller | Submit and manage owned farm information for review. |
| FR-26 | Administrator | Approve, reject, suspend, or reinstate eligible farms. |
| FR-27 | Administrator | Suspend or reinstate eligible user accounts. |
| FR-28 | Buyer | Complete a development-only simulated payment for the buyer's own payable order. |
| FR-29 | Buyer | Cancel the buyer's own pending purchase request. |
| FR-30 | Buyer | Request password recovery and reset the password using valid verification proof. |
| FR-31 | Buyer | Withdraw an eligible non-leading active bid before auction closure. |
| FR-32 | Seller | Accept an eligible active bid early to close the auction and create a payable order. |
| FR-33 | System | Close expired auctions, select a winner where applicable, and publish the result. |

Administrative approval is included because it is a prerequisite for the trading demonstration. A general complaints-management system is not part of this draft.

## 2.2 Non-Functional Requirements

These are acceptance criteria, not assertions that all measurements have passed. Existing functional checks do not establish performance, load capacity, or broad browser compatibility.

| ID | Attribute | Requirement and verification |
| --- | --- | --- |
| NFR-01 | Usability | Representative users should complete browsing and a purchase workflow without assistance. Record task completion and observed difficulties. |
| NFR-02 | Performance | Target normal page requests within three seconds under a declared test setup. Specify build mode, hardware, dataset, network, request boundaries, sample count, and percentile before reporting results. Formal measurement remains pending. |
| NFR-03 | Password security | Store password hashes rather than plaintext passwords in the user database. Verify hashing and compare behavior by code review and focused authentication checks. |
| NFR-04 | Authorization | Enforce role and ownership permissions on the server. Test wrong-role access and access to another user's orders, products, and payments. |
| NFR-05 | Responsiveness | Keep principal workflows usable at mobile, tablet, and desktop widths. Check overflow, readable content, and reachable controls. |
| NFR-06 | Reliability | Repeated or competing operations must not create duplicate settlements or inconsistent order and inventory states. Verify transactions and repeated requests. |
| NFR-07 | Live updates | Target bid visibility on a second connected client within two seconds under a declared test setup. Define timing from accepted bid to rendered update, record samples and clock method. Formal measurement remains pending. |
| NFR-08 | Maintainability | Separate interface, business rules, persistence, and real-time communication into identifiable modules. Verify against source structure. |
| NFR-09 | Compatibility | Validate main workflows on declared modern browser versions. Record browser and OS versions; do not infer broad support from one Chrome run. |
| NFR-10 | Localization | Display Arabic text and right-to-left layouts consistently in principal screens. Check forms, navigation, amounts, and mixed-language content. |
| NFR-11 | Data integrity | Reject invalid quantities, amounts, unauthorized operations, and illegal state transitions without partial transaction effects. |
| NFR-12 | Extensibility | Keep provider integrations and business modules separable to support future changes. Architecture review establishes modularity, not proven production scalability. |

## 2.3 System Actors

| Actor | Responsibilities and limits |
| --- | --- |
| Visitor | Browse, search, view details, and register. Cannot place orders or bids while unauthenticated. |
| Buyer | Manage permitted account details, submit orders and bids, perform simulated payment, track own orders, and confirm receipt. Can request seller promotion. |
| Seller | Approved merchant who manages owned farms and listings, reviews incoming requests and bids, and updates delivery status. Buyer-only purchase and bidding actions require the buyer role. |
| Administrator | Review merchant and farm applications and moderate eligible users and farms. An administrator is not assumed to act as a buyer or seller. |

The expiry worker and payment simulator are internal components, not human actors. A real payment provider should appear only in a separately identified future or externally configured deployment scenario.

## 2.4 Use Case Diagram Specification

Use these associations when preparing the UML use case diagram:

- Visitor: Browse Marketplace; View Product; Register Account; Sign In.
- Buyer: Manage Profile; Request Seller Promotion; Place Fixed-Price Order; Track Order; Cancel Pending Order; Place Bid; Withdraw Eligible Bid; Simulate Payment; Confirm Receipt; Recover Password.
- Seller: Manage Farm; Manage Product; Review Purchase Request; Review Auction Bids; Accept Bid Early; Update Delivery Status; Manage Profile.
- Administrator: Review Merchant Application; Review Farm; Moderate User; Moderate Farm; Sign In.

Place all use cases inside the Mahaseel system boundary and actors outside it. Do not use UML `include` merely to represent chronological steps: payment and receipt confirmation happen later and are separate user interactions. Describe their prerequisites in the use case text.

## 2.5 Use Case Descriptions

### UC-01 — Purchase a Product at a Fixed Price

**Primary actor:** Buyer. **Supporting actor:** Seller.

**Related requirements:** FR-03, FR-11, FR-13–FR-17, FR-22, FR-28, FR-29.

**Preconditions:** The buyer is signed in with an active eligible account. The seller and farm are eligible. An active fixed-price listing has sufficient available quantity.

**Main flow:**
1. The buyer opens a fixed-price product and enters a quantity and required fulfillment details.
2. The system validates the product, quantity, permissions, and availability and creates a PENDING request.
3. The seller reviews and accepts the pending request.
4. The system rechecks availability, reserves the relevant quantity, and moves the order to AWAITING_PAYMENT with a payment action.
5. The buyer completes UC-02 using the successful simulation outcome.
6. The system records successful payment and moves the order to ACCEPTED. This state means paid; merchant acceptance alone does not produce it.
7. The seller updates the separate delivery status through the applicable fulfillment path until DELIVERED.
8. The buyer performs UC-03 to confirm receipt.
9. The system moves the order to COMPLETED.

**Alternative flows:** An invalid quantity, unavailable product, or ineligible farm prevents submission. Before acceptance, the seller can reject the request or the buyer can cancel it. If acceptance cannot reserve stock, the system rejects the transition. If payment preparation fails, the system reports failure and compensates the acceptance attempt. An unsuccessful payment does not authorize delivery. Receipt confirmation before delivery is rejected.

**Postconditions:** On success, the order is completed and the inventory and payment records reflect the transaction. Rejected, cancelled, or failed branches do not imply a completed sale.

### UC-02 — Complete a Simulated Payment

**Primary actor:** Buyer.

**Related requirements:** FR-17, FR-28; NFR-04, NFR-06, NFR-11.

**Preconditions:** The local development deployment has demo payments enabled. The signed-in buyer owns an eligible order awaiting payment and its associated payment record.

**Main flow:**
1. The buyer opens the payment action for the order.
2. The system displays the simulated transaction and its amount.
3. The buyer selects the successful demonstration outcome.
4. The server validates ownership and payment eligibility and records the result atomically.
5. The order becomes ACCEPTED and the buyer returns to order tracking.

**Alternative flows:** A selected failure outcome leaves the sale unpaid and does not enable fulfillment. Another user's payment cannot be settled. Repeating a successful settlement must not duplicate financial effects. Demo settlement is unavailable when the required development/demo configuration is absent.

**Postconditions:** A successful simulated payment is recorded once. No real money is charged or transferred.

### UC-03 — Confirm Product Receipt

**Primary actor:** Buyer.

**Related requirements:** FR-15, FR-17, FR-22.

**Preconditions:** The buyer owns the order. Order status is ACCEPTED and delivery status is DELIVERED.

**Main flow:**
1. The buyer opens the delivered order.
2. The buyer selects receipt confirmation.
3. The server validates ownership and the current order and delivery states.
4. The system marks the order COMPLETED and applies the associated internal settlement once.
5. The buyer sees the completed order.

**Alternative flows:** Confirmation is rejected if the order belongs to another user, is unpaid, has not been delivered, or has already completed.

**Postconditions:** The order is completed. Repeated confirmation cannot repeat settlement effects.

### UC-04 — Place a Bid and Receive Live Updates

**Primary actor:** Buyer. **Other participant:** A second connected buyer or viewer.

**Related requirements:** FR-18–FR-21; NFR-04, NFR-07, NFR-11.

**Preconditions:** An eligible auction is active and its closing time has not passed. The bidder is an active authenticated buyer and is not the product owner. Viewers have opened the auction and joined its live update channel.

**Main flow:**
1. Buyer A opens the auction and views its starting price or current highest bid.
2. Buyer A submits a positive bid. The first bid must meet the starting price; subsequent bids must exceed the current bid.
3. The server validates eligibility, timing, and amount against current data and records the bid transactionally.
4. The system updates the current price and broadcasts a bid update to connected auction viewers.
5. Buyer B sees the new amount without manually refreshing.
6. Buyer B submits a higher valid bid, and Buyer A receives the resulting update.

**Alternative flows:** A stale or insufficient amount is rejected. Bids after closure or on ineligible products are rejected. Concurrent bids are checked against the authoritative state. Loss of the live connection can delay visibility; the displayed state must be refreshed after reconnection before further evaluation.

**Postconditions:** The accepted bid and current auction price are consistent. Live display behavior is testable separately from the formal two-second performance target.

### UC-05 — Close an Auction and Create an Order

**Primary actor for early closure:** Seller. **Trigger for scheduled closure:** Auction deadline.

**Related requirements:** FR-12, FR-21, FR-32, FR-33.

**Preconditions:** An auction is eligible for the selected closing path. Early acceptance requires an active eligible bid on the seller's own listing.

**Main flow — scheduled closure:**
1. The auction closing time is reached.
2. The expiry process checks the auction's current state.
3. If valid bids exist, the system selects the winning bid and closes the auction.
4. The system creates the winner's order awaiting payment and publishes closure information.
5. The winning buyer continues through simulated payment, delivery tracking, and receipt confirmation.

**Alternative flow — early closure:** The seller reviews bids and accepts an eligible active bid before the deadline. The system validates ownership and auction eligibility, closes the auction, and creates the selected buyer's payable order.

**Alternative flow — no bids:** The auction closes without a winner or purchase order. A concurrent closure or acceptance must not create a second winning order.

**Postconditions:** The auction has one final outcome. A winning outcome produces a payable order, not an already paid or delivered order.

### UC-06 — Review Seller and Farm Eligibility

**Primary actor:** Administrator. **Supporting actors:** Buyer applying to become a seller; Seller submitting a farm.

**Related requirements:** FR-23–FR-27.

**Preconditions:** The applicant is authenticated and has submitted the relevant request. The administrator is authenticated through the protected administrative workflow.

**Main flow:**
1. A buyer requests seller promotion.
2. The administrator reviews and approves the application.
3. The approved seller submits farm information.
4. The administrator reviews and approves the farm.
5. The seller uses the eligible farm to publish trading listings.

**Alternative flows:** The administrator rejects an application with the applicable explanation. A farm or user may subsequently be suspended. Ineligible farms and accounts must not continue to initiate prohibited trading operations. Reinstatement follows administrative authorization.

**Postconditions:** Merchant and farm eligibility are explicitly recorded and enforced by trading services.

## Evidence and report integration notes

The current review checked backend role definitions; order and delivery enums; order controller and service guards/transitions; auction controller, service, and live gateway; demo payment routes; and merchant/farm moderation routes. Source review establishes implemented behavior, not a fresh successful end-to-end run.

Earlier local work recorded completed fixed-price and two-client auction scenarios. For the final report, retain dated test evidence and distinguish those earlier checks from new runs. Formal page-latency, bid-latency, cross-browser, and representative-user studies remain to be recorded.

Source locations (backend repository):
- src/common/enums/role.enum.ts
- src/common/enums/order-status.enum.ts
- src/modules/orders/orders.controller.ts and orders.service.ts
- src/modules/auctions/auctions.controller.ts, auctions.service.ts, and auctions.gateway.ts
- src/modules/payments/payments.controller.ts and demo-payments.service.ts
- src/modules/admin/controllers/admin-users.controller.ts and admin-farms.controller.ts

Next report steps: draw the UML use case diagram, document architecture and entity relationships, select screenshots, and populate the timeline and contribution sections using the team's actual work. Credit the reused original project in section 4.4 and References. Do not invent team assignments, dates, originality claims, or external study findings.