import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Check, Clock, BookOpen, Trash2, Award, ChevronDown, ChevronUp, Library, Zap, ArrowRight, ExternalLink } from 'lucide-react';

const INTERVALS = [1, 3, 7, 14];
const CATEGORIES = ['Configurator', 'Product Catalog', 'Pricing', 'Quoting / TLE', 'Promotions', 'Ramp Deals', 'Approvals', 'Assets & Amendments', 'Order Mgmt / DRO', 'Billing', 'Usage & Consumption', 'Contracts (CLM)', 'Doc Gen', 'Agentforce / AI', 'Platform', 'Strategy / Roadmap', 'Other'];
const CATEGORY_COLORS = {
  'Configurator': '#14B8A6', 'Product Catalog': '#0EA5E9', 'Pricing': '#8B5CF6',
  'Quoting / TLE': '#F59E0B', 'Promotions': '#EC4899', 'Ramp Deals': '#F97316',
  'Approvals': '#22C55E', 'Assets & Amendments': '#84CC16', 'Order Mgmt / DRO': '#06B6D4',
  'Billing': '#EF4444', 'Usage & Consumption': '#A78BFA', 'Contracts (CLM)': '#64748B',
  'Doc Gen': '#94A3B8', 'Agentforce / AI': '#D946EF', 'Platform': '#78716C',
  'Strategy / Roadmap': '#FBBF24', 'Other': '#9CA3AF',
};

// ─── Compiled release library: Winter '25 (252) → Summer '26 (262) ───
// Each thread = one capability tracked across releases. `current` = latest state.
const LIBRARY = [
  {
    id: 'lib-configurator', category: 'Configurator', title: 'Advanced Configurator (constraint-based engine)',
    current: "Default configurator for new orgs since Summer '25. Constraint-first CML replaces one-directional IF/THEN rules; sub-second solve on quotes up to 10,000 lines. Object-data constraints support 50,000 rows. In-place attribute editing and instance cloning from option cards, localized runtime messages, configuration logs, and an LWC wire adapter for the Configurator API. Standard Configurator is in maintenance mode.",
    timeline: [
      { r: "Spring '25", t: "First appearance — If-Then logic + constraint models; compact mode, in-configurator product search, custom component fields, save/reuse configurations" },
      { r: "Summer '25", t: "GA (release 256). Default for new orgs. CML on Hyperforce solver, 10k-line performance, migration tooling. Standard Configurator → maintenance mode" },
      { r: "Winter '26", t: "Constraint models editable from product records; import product component groups; object data for constraints (50k rows); config-rule → constraint conversion tool" },
      { r: "Spring '26", t: "Runtime message translation, non-blocking UI, persistent error panel, denser layout, configuration logs, LWC wire adapter, LMS for 3rd-party configurators" },
      { r: "Summer '26", t: "Rules now evaluate live during catalog browsing — see Product Discovery thread" },
    ],
    why: "The single biggest architectural break from legacy CPQ. Constraint modeling is a different mental model than product/price rules — this is where most CPQ migration estimates go wrong.",
    links: [
      { kind: "Trailhead", label: "Configure Agentforce Revenue Management (trail)", url: "https://trailhead.salesforce.com/content/learn/trails/configure-revenue-cloud" },
      { kind: "Trailhead", label: "Discover and Configure Products (module)", url: "https://trailhead.salesforce.com/content/learn/modules/efficient-sales-with-revenue-cloud/discover-and-configure-products" },
      { kind: "Guide", label: "What is the Advanced Configurator", url: "https://thecloudupdate.co/what-is-the-advanced-configurator/" },
      { kind: "Release notes", label: "Winter '25 config rules with fewer conditions", url: "https://help.salesforce.com/s/articleView?id=release-notes.rn_product_configurator_write_configuration_rules_with_fewer_conditions_and_actions.htm&release=252&type=5" },
      { kind: "Release notes", label: "Nested option groups in bundles", url: "https://help.salesforce.com/s/articleView?id=release-notes.rn_product_configurator_view_nested_options_group_for_product_bundles.htm&release=252&type=5" },
    ],
  },
  {
    id: 'lib-tle', category: 'Quoting / TLE', title: 'Sales Transaction Line Editor (STLE)',
    current: "Full-page height (no fixed container) as of Summer '26. Consolidated groups with nesting, inline adjustments, product quick-add, bulk delete, deep clone of quotes/lines/groups, advanced filtering by errored/ramped/unconfigured or custom criteria, and support for up to 1,000 lines. Instant Pricing recalculates only price-impacted lines and can be on by default.",
    timeline: [
      { r: "Winter '25", t: "Groups introduced (manual + automatic/dynamic criteria); 1,000-line large transactions in pilot" },
      { r: "Spring '25", t: "Multi-group editing, collapse/expand; 1,000 lines; custom fields on Price by Usage page" },
      { r: "Summer '25", t: "Deep clone of quote line items and quote line groups; Contract Pricing Schedule component" },
      { r: "Winter '26", t: "STLE consolidates groups into one interface — nested groups, inline adjustments, quick add, bulk delete, refreshed usage-product UI; Quote Deep Clone" },
      { r: "Spring '26", t: "Advanced filtering; automatic line sequencing on quote→order (pilot); sensitive-data protection (price without seeing cost); context reuse fixes stale-data race conditions; Always-On Instant Pricing" },
      { r: "Summer '26", t: "Editor scales to fill the page — full ramp schedules visible without nested scrolling" },
    ],
    why: "This is the surface reps actually judge the platform on. Most Winter '25-era demo objections about the line editor are now stale — worth re-recording demos.",
    links: [
      { kind: "Trailhead", label: "Explore ARM Fundamentals (trail)", url: "https://trailhead.salesforce.com/content/learn/trails/explore-revenue-cloud-fundamentals" },
      { kind: "Guide", label: "Customizing the Transaction Line Editor", url: "https://thecloudupdate.co/how-to-customize-the-transaction-line-editor-in-salesforce-revenue-lifecycle-management/" },
      { kind: "Release notes", label: "Winter '25 transaction groups", url: "https://help.salesforce.com/s/articleView?id=release-notes.rn_qocal_organize_your_transactions_with_groups.htm&release=252&type=5" },
      { kind: "Release notes", label: "Winter '25 large sales transactions", url: "https://help.salesforce.com/s/articleView?id=release-notes.rn_qocal_large_sales_transactions.htm&release=252&type=5" },
      { kind: "Video", label: "Summer '26 STLE demo (02:13)", url: "https://www.youtube.com/watch?v=0e4TQlMWmY0&t=133s" },
    ],
  },
  {
    id: 'lib-pricing', category: 'Pricing', title: 'Pricing procedures & the pricing engine',
    current: "Formula-Based Pricing supports nested conditional IF statements with no code. Discounts and totals propagate across up to 5 levels of quote hierarchy with ascending roll-up and horizontal cross-field calculations. Apex pre/post hooks wrap procedures. Procedure plans package for cross-org deployment. Simulation runs against real quote/order lines, and advanced price logging captures input values and exception detail. Renamed Revenue Cloud Operations Console.",
    timeline: [
      { r: "Spring '25", t: "Einstein GenAI-suggested context tags; Discount Distribution Service with product/category exclusions and floor prices; multi-output resolution strategy in pricing tables" },
      { r: "Summer '25", t: "Cumulative (asset-inclusive) volume/tier pricing; DDS visible in price waterfall; simulation using real quote lines; Apex pre/post hooks on procedures" },
      { r: "Winter '26", t: "Multiple formulas in a single Formula element — fewer elements, fewer limit collisions" },
      { r: "Spring '26", t: "5-level nested propagation, conditional IF statements, packageable procedure plans, advanced price log settings, auto-numbered steps, console rename" },
    ],
    why: "Apex hooks plus nested IF logic closed the two gaps that used to force custom code. Strong material for a 'why RCA now' pitch to CPQ shops with heavy price rule debt.",
    links: [
      { kind: "Trailhead", label: "Advanced Price Management with ARM", url: "https://trailhead.salesforce.com/content/learn/modules/advanced-price-management-with-revenue-cloud" },
      { kind: "Guide", label: "Pricing Procedures in Revenue Cloud", url: "https://thecloudupdate.co/pricing-procedures-in-salesforce-revenue-cloud/" },
      { kind: "Deep dive", label: "Spring '26 pricing enhancements", url: "https://thecloudupdate.co/salesforce-revenue-cloud-spring-26-new-features/" },
      { kind: "Release notes", label: "Revenue release notes hub", url: "https://help.salesforce.com/s/articleView?id=release-notes.rn_revenue.htm&type=5" },
    ],
  },
  {
    id: 'lib-promotions', category: 'Promotions', title: 'Promotions engine (net-new)',
    current: "Introduced in Spring '26. Pricing designers build manual and automatic promotions discounting products or categories, with eligibility by rule and sales channel, configurable evaluation when several promotions apply, display during catalog browsing, automatic application on add-to-transaction, waterfall visibility, and support during amendments and renewals. Connect REST API retrieves eligible promotions. Requires the Global Promotions Management Basic add-on license.",
    timeline: [{ r: "Spring '26", t: "Net-new capability — no prior release history" }],
    why: "First real answer to a long-standing CPQ gap. Note the separate add-on license — it changes deal pricing conversations, so confirm before scoping.",
    links: [
      { kind: "Deep dive", label: "Spring '26 Promotions overview", url: "https://thecloudupdate.co/salesforce-revenue-cloud-spring-26-new-features/" },
      { kind: "Release notes", label: "Revenue release notes hub", url: "https://help.salesforce.com/s/articleView?id=release-notes.rn_revenue.htm&type=5" },
      { kind: "Trailhead", label: "Configure ARM (trail)", url: "https://trailhead.salesforce.com/content/learn/trails/configure-revenue-cloud" },
    ],
  },
  {
    id: 'lib-ramp', category: 'Ramp Deals', title: 'Ramp deals (multi-dimensional quoting)',
    current: "Guided ramp wizard as of Summer '26 — define period count, period length, and trial segments (e.g. months 1–3 at zero quantity) on one screen and the schedule generates itself. Multiple independent ramp schedule groups per quote or order, amendable alongside non-ramped assets with differing state period dates, and billed accurately per group. Fulfillable through DRO.",
    timeline: [
      { r: "Winter '25", t: "Ramp deals introduced — price and quantity segments, trial periods ahead of multi-year terms" },
      { r: "Spring '25", t: "Ramp deals supported in Billing; ramp fulfillment through DRO" },
      { r: "Spring '26", t: "Multiple independent ramp schedule groups on one transaction; mixed ramped/non-ramped amendments; billing for multiple ramp groups" },
      { r: "Summer '26", t: "Guided Ramp Schedule wizard replaces manual segment cloning; structured trials survive through to billing" },
    ],
    why: "MDQ parity was the loudest CPQ-migration blocker for two years. It's now arguably better than CPQ — lead with this against legacy-CPQ incumbents.",
    links: [
      { kind: "Release notes", label: "Winter '25 ramp deals", url: "https://help.salesforce.com/s/articleView?id=release-notes.rn_ramp_deals.htm&release=252&type=5" },
      { kind: "Guide", label: "Ramp Deals for Groups (Winter '26)", url: "https://thecloudupdate.co/ramp-deals-for-groups-in-salesforce-revenue-cloud-winter-26/" },
      { kind: "Video", label: "Summer '26 ramp wizard demo (02:44)", url: "https://www.youtube.com/watch?v=0e4TQlMWmY0&t=164s" },
    ],
  },
  {
    id: 'lib-approvals', category: 'Approvals', title: 'Advanced Approvals',
    current: "Flow-native (serial, parallel, record-triggered, autolaunched). Approvers act in Slack with a rich quote summary, line-item drill-down, and real-time sync back to Salesforce on desktop or mobile. Up to 30 conditions per stage exit / step entry / step exit, nine additional condition data types, custom auto-approval flow logic, skippable entry checks on resubmission, and Lightning or Visualforce email templates across 8 notification reasons. Approval preview shows the chain before submission; Spring '26 added segment-level Flow Approval debugging.",
    timeline: [
      { r: "Winter '25", t: "Advanced Approvals moves on-platform, built in Flow Builder as approval orchestrations" },
      { r: "Summer '25", t: "Smart Approvals return — auto re-approve records already approved" },
      { r: "Winter '26", t: "Approval component previews the approval chain and submits without custom UI" },
      { r: "Spring '26", t: "30 conditions per step (was 10), 9 more data types, custom auto-approval logic, custom email templates, skip condition checks" },
      { r: "Summer '26", t: "Approve or reject directly in Slack with full quote context" },
    ],
    why: "Slack approvals are the cycle-time story execs care about. The 10 → 30 condition ceiling also unblocks approval matrices that previously needed workarounds.",
    links: [
      { kind: "Guide", label: "Revenue Cloud Advanced Approvals", url: "https://thecloudupdate.co/advanced-approvals/" },
      { kind: "Release notes", label: "Winter '25 Advanced Approvals", url: "https://help.salesforce.com/s/articleView?id=release-notes.rn_qocal_advanced_approvals.htm&release=252&type=5" },
      { kind: "Video", label: "Summer '26 Slack approvals demo (07:06)", url: "https://www.youtube.com/watch?v=0e4TQlMWmY0&t=426s" },
    ],
  },
  {
    id: 'lib-catalog', category: 'Product Catalog', title: 'Product Catalog Management & discovery',
    current: "Product Discovery is now a live working surface: constraint rules run in real time on the product list so incompatible products are disabled with an explanation before a rep adds them, rule-based recommendations surface compatible products in the same view, an embedded panel shows the live transaction with pricing and quantities, and selections save without leaving discovery. Backed by a refreshable PCM cache, faceted search, configurable search/filter limits, 200 attributes per product, category sort order, bulk selection beyond 20 products, and EPC as a catalog source.",
    timeline: [
      { r: "Winter '25", t: "Guided Product Selection; custom product browsing flows; nested option groups in bundles" },
      { r: "Spring '25", t: "Product deep clone (attributes, components, selling models); decimal quantities with per-product rounding; faceted search" },
      { r: "Summer '25", t: "Default catalog; guided selling visibility control; attribute support 15 → 200; Quote Visibility dropdown returns; auto-renewal defaults" },
      { r: "Winter '26", t: "PCM cache for browse performance; product category sort order" },
      { r: "Spring '26", t: "Simplified cache refresh; higher search/filter limits; select >20 products at once; EPC as catalog source" },
      { r: "Summer '26", t: "Real-time constraint rules + recommendations + live transaction panel inside Browse Catalog" },
    ],
    why: "The shift from 'validate at the end' to 'guardrails while building' is the demo moment. Pair it with the Configurator thread when pitching complex-bundle prospects.",
    links: [
      { kind: "Trailhead", label: "Configure Product Offerings with ARM", url: "https://trailhead.salesforce.com/content/learn/modules/revenue-cloud-design/set-up-your-product-offerings" },
      { kind: "Guide", label: "Qualification & Disqualification Rules", url: "https://thecloudupdate.co/implementing-qualification-disqualification-rules-in-salesforce-revenue-cloud/" },
      { kind: "Troubleshooting", label: "Product not available in Browse Catalogs", url: "https://thecloudupdate.co/rlm-product-not-available-in-browse-catalogs/" },
      { kind: "Release notes", label: "Winter '25 guided product selection", url: "https://help.salesforce.com/s/articleView?id=release-notes.rn_product_catalog_guide_users_to_find_the_right_products.htm&release=252&type=5" },
    ],
  },
  {
    id: 'lib-assets', category: 'Assets & Amendments', title: 'Asset lifecycle & amendments',
    current: "Asset transfer between accounts with contract reassignment, rollback of the most recent asset action, automatic co-termination on contract-sourced quotes, price-only amendments with CPI-based uplift rules, extended terms without cancel-and-replace, native product swap / upgrade / downgrade tracking linked across quote lines, order items and asset actions, editable future-dated amendments, and adjustable subscription start dates. The old 10 asset-action-source amendment cap is gone.",
    timeline: [
      { r: "Summer '25", t: "Amendment limit removed; adjust subscription asset start dates post-creation; negotiate and track renewal uplifts down to assets" },
      { r: "Winter '26", t: "Asset transfer, asset action rollback, automatic co-termination, price-only amendments with CPI rules, extended terms on amendment quotes" },
      { r: "Spring '26", t: "Product swap/upgrade/downgrade tracking; future-dated amendments editable before activation" },
    ],
    why: "Renewals and amendments are where CPQ implementations accumulate custom code. Every item here removes a common workaround — good discovery-question material.",
    links: [
      { kind: "Trailhead", label: "Manage Customer Asset Amendments", url: "https://trailhead.salesforce.com/content/learn/modules/asset-lifecycle-management-with-revenue-cloud/manage-customer-asset-amendments" },
      { kind: "Deep dive", label: "Winter '26 asset management features", url: "https://thecloudupdate.co/revenue-cloud-winter-26-release-a-deep-dive-into-the-new-features/" },
      { kind: "Guide", label: "Price uplift on renewals: fixed vs CPI", url: "https://thecloudupdate.co/salesforce-summer-26-agentforce-revenue-management-top-6-features/" },
    ],
  },
  {
    id: 'lib-dro', category: 'Order Mgmt / DRO', title: 'Dynamic Revenue Orchestrator',
    current: "General-purpose orchestration, not just sales orders. Any transaction type runs through the usage-type framework with a bring-your-own context definition (e.g. Dunning). Fulfillment plans originate from Quotes, Cases, Incidents, Service Requests and custom objects. Supports staged assetization, cross-plan dependencies, future-dated and interval-based steps, order prioritization, mid-flight change orders, custom logic between decomposition and plan generation, automatic callout pause during external downtime, rule migration across orgs via Data API, and Industries CPQ orders without EPC migration.",
    timeline: [
      { r: "Spring '25", t: "Order prioritization, staged assetization, cross-plan dependencies, future-dated steps, ramp fulfillment" },
      { r: "Summer '25", t: "Fulfillment plans from any standard or custom object; change orders during in-flight fulfillment" },
      { r: "Spring '26", t: "Any transaction type via usage-type framework; custom decomposition logic; Industries CPQ integration; enhanced decomposition workspace; callout failure pause; rule migration; move / change-of-plan orders" },
    ],
    why: "Staged assetization is the unlock for triggering billing and rev rec before full fulfillment — directly relevant to any ERP-integrated delivery.",
    links: [
      { kind: "Trailhead", label: "Prepare for Revenue Management Consultant cert (orchestration modules)", url: "https://trailhead.salesforce.com/content/learn/trails/prepare-for-your-salesforce-revenue-cloud-consultant-exam" },
      { kind: "Deep dive", label: "Spring '26 DRO updates", url: "https://thecloudupdate.co/salesforce-revenue-cloud-spring-26-new-features/" },
      { kind: "Deep dive", label: "Spring '25 DRO (staged assetization, dependencies)", url: "https://thecloudupdate.co/revenue-cloud-spring-25-release/" },
    ],
  },
  {
    id: 'lib-billing', category: 'Billing', title: 'Billing & invoicing',
    current: "Full-stack billing: policies, treatments, advance/arrears, multiple legal entities, invoice schedulers (ad-hoc, multicurrency, editable drafts), billing profiles, suspend billing, invoice preview and on-demand PDF generation, invoice ingestion from external data, a built-in standard tax engine with header-level totals and tax IDs, credit memo voiding/recovery with sequential numbering, billing arrangements splitting amounts across accounts by percentage, order-item-level billing as items deliver, billing frequencies decoupled from pricing frequency, pre-tokenized payment methods, rule-based payment application, custom payment retries, Salesforce Payments integration, collections plans with automated dunning, and self-service invoice viewing and payment in Experience Cloud.",
    timeline: [
      { r: "Winter '25", t: "Invoice Management arrives — billing policies, treatments, advance/arrears, multi-legal-entity, invoice schedulers, credit memo line conversion" },
      { r: "Spring '25", t: "Scheduler enhancements, suspend billing, Invoice Preview API, on-demand invoices, Invoice Ingestion API, ramp deals in billing" },
      { r: "Summer '25", t: "Billing Operations Console + dedicated Billing app, billing profiles, UI invoice preview, Salesforce Payments integration, Collections with dunning emails" },
      { r: "Winter '26", t: "Self-service billing in Experience Cloud — view invoices, download PDFs, pay online" },
      { r: "Spring '26", t: "Dispute resolution templates, statement of account, order item billing, flexible billing frequencies, standard tax engine, billing arrangements, payment automation" },
      { r: "Summer '26", t: "Billing Employee Assistance Agent recommends dunning strategies from payment history and disputes; Billing Service Assistance Agent handles inquiries" },
    ],
    why: "Two years ago Billing was the weakest pillar and the main reason deals went to third parties. The native tax engine and dispute workflows change that objection materially.",
    links: [
      { kind: "Trailhead", label: "Billing Management with Revenue Cloud", url: "https://trailhead.salesforce.com/content/learn/modules/billing-management-with-revenue-cloud" },
      { kind: "Trailhead", label: "Set Up Billing Basics", url: "https://trailhead.salesforce.com/content/learn/modules/billing-management-with-revenue-cloud/set-up-billing-basics" },
      { kind: "Trailhead", label: "Design & Manage Invoicing Workflows", url: "https://trailhead.salesforce.com/content/learn/modules/revenue-cloud-design" },
      { kind: "Release notes", label: "Winter '25 Billing / Invoice Management", url: "https://help.salesforce.com/s/articleView?id=release-notes.rn_billing.htm&release=252&type=5" },
      { kind: "Deep dive", label: "Winter '26 billing & self-service", url: "https://ideahelix.com/whats-new-in-revenue-cloud-winter-2026-release/" },
    ],
  },
  {
    id: 'lib-usage', category: 'Usage & Consumption', title: 'Usage management & consumption',
    current: "Guided setup wizard configures the usage resource, policy and rate card entries on one screen and wires the relationships, with a single-call activation API and a validator that flags cross-object misconfiguration early. Rate card entries capture automatically at quote save so later catalog changes don't alter agreed rates. Assets generate for usage products with grant binding and rate selection. Daily usage and overage monitoring runs through the billing period, wallet balances and consumption records surface in Experience Cloud, and the Consumption Agent applies overage rates to calculate real-time monetary impact for reps.",
    timeline: [
      { r: "Winter '25", t: "Rate Management introduced — rate cards, rate card entries, volume discounts on usage products" },
      { r: "Spring '25", t: "Usage Management unification, usage modeling, aggregation methods/periods, negotiable rating elements, billing for usage products via Data Processing Engine, Wallet Management" },
      { r: "Winter '26", t: "Usage Management tools and APIs available in Experience Cloud" },
      { r: "Spring '26", t: "Usage product validator, automatic rate card capture, asset generation for usage products, daily usage/overage monitoring, wallet visibility in portals" },
      { r: "Summer '26", t: "Guided Usage Product Setup wizard; single-call activation API; Consumption Agent surfaces real-time overage dollars" },
    ],
    why: "Usage setup was the steepest configuration tax in the product. The wizard plus validator meaningfully lowers the estimate on consumption-model projects.",
    links: [
      { kind: "Guide", label: "Complete Guide to Usage Management", url: "https://thecloudupdate.co/guide-to-usage-management-in-salesforce-revenue-cloud/" },
      { kind: "Guide", label: "Creating Usage-Based Products", url: "https://thecloudupdate.co/extend-salesforce-rlm-usage-based-products/" },
      { kind: "Guide", label: "Commit products: token, spend, quantity", url: "https://thecloudupdate.co/commit-products-in-salesforce-revenue-cloud/" },
      { kind: "Release notes", label: "Winter '25 Rate Management", url: "https://help.salesforce.com/s/articleView?id=release-notes.rn_rate_management.htm&release=252&type=5" },
      { kind: "Video", label: "Summer '26 guided usage setup (10:06)", url: "https://www.youtube.com/watch?v=0e4TQlMWmY0&t=606s" },
    ],
  },
  {
    id: 'lib-clm', category: 'Contracts (CLM)', title: 'Salesforce Contracts (CLM)',
    current: "Microsoft 365 add-in authoring with real-time section and clause search, clause formatting preserved on insert (indentation, spacing, lists, fonts), optional hiding of section names in generated output, profile-based section edit restrictions, user- or profile-based internal review modes, data true-up beyond 200 field tokens including line-item tokens and related quote/opportunity records, redline comparison documents between versions, template migration across orgs preserving clause references and access controls, async check-in for documents over 200 elements, and bulk contract document extraction.",
    timeline: [
      { r: "Spring '26", t: "Section visibility control, clause formatting preservation, profile-based access, redline comparison, template migration, async check-in, in-add-in search" },
      { r: "Summer '26", t: "Bulk extraction of contract documents" },
    ],
    why: "Profile-based section access and redlining are the two things legal teams ask about in every CLM evaluation. Worth building a short legal-stakeholder demo around.",
    links: [
      { kind: "Trailhead", label: "Salesforce Contracts Foundations", url: "https://trailhead.salesforce.com/content/learn/modules/salesforce-contracts-foundations" },
      { kind: "Deep dive", label: "Spring '26 Salesforce Contracts improvements", url: "https://thecloudupdate.co/salesforce-revenue-cloud-spring-26-new-features/" },
      { kind: "Release notes", label: "Revenue release notes hub", url: "https://help.salesforce.com/s/articleView?id=release-notes.rn_revenue.htm&type=5" },
    ],
  },
  {
    id: 'lib-docgen', category: 'Doc Gen', title: 'Document generation',
    current: "A Generate Document Lightning Web Component drops onto any record page — Quote, Order, Contract — producing DOCX, PPTX or PDF with no OmniStudio license required. Context Service feeds data with design-time filtering (up to 5 conditions) and Data Processing Engine transformations as an alternative to Data Mapper extracts. Apex plug-ins handle advanced formatting and grouping, single files reach 200 MB, and preview handling is consistent across browsers and Experience Cloud.",
    timeline: [
      { r: "Spring '26", t: "Context data filtering, Apex data transformation, 200 MB files, hybrid preview handling, preview storage management" },
      { r: "Summer '26", t: "Generate Document LWC with no OmniStudio license; DPE transformations via Context Service; no wrapper LWCs or OmniScripts needed" },
    ],
    why: "Dropping the OmniStudio license requirement removes a real cost objection on doc-gen-only deals. Check this before quoting OmniStudio on a proposal.",
    links: [
      { kind: "Guide", label: "Setting up Document Builder", url: "https://thecloudupdate.co/how-to-set-up-document-builder-in-salesforce-revenue-cloud/" },
      { kind: "Guide", label: "Context Service for Document Generation", url: "https://thecloudupdate.co/document-generation-context-service-salesforce-revenue-cloud/" },
      { kind: "Video", label: "Summer '26 Generate Document LWC (06:01)", url: "https://www.youtube.com/watch?v=0e4TQlMWmY0&t=361s" },
      { kind: "Deep dive", label: "Summer '26 doc gen + DPE (StratusCarta)", url: "https://www.stratuscarta.com/post/agentforce-revenue-management-summer-26-262-release-notes-highlights" },
    ],
  },
  {
    id: 'lib-agentforce', category: 'Agentforce / AI', title: 'Agentforce across the revenue lifecycle',
    current: "Quoting Agent generates quotes and amendments from natural language, enforces business rules and streamlines approvals, and is reachable by partner users through Embedded Messaging in Experience Cloud. Rule-based product recommendations run while building quotes. Billing Employee and Billing Service Assistance Agents handle internal billing insight and customer inquiries. The Consumption Agent surfaces real-time overage impact. Token overage detection auto-generates token-pack quotes. Momentum captures calls, emails and meetings into structured CRM data. Tableau MCP and generally available Hosted MCP Servers let external agents reach governed Salesforce and analytics data through the Trust Layer.",
    timeline: [
      { r: "Spring '25", t: "Einstein GenAI suggests pricing procedure context tags" },
      { r: "Summer '25", t: "Agentforce Quoting skill ships — natural-language quotes and amendments" },
      { r: "Spring '26", t: "Product recommendations, Billing Service/Employee Assistants, token overage detection, partner quoting via Embedded Messaging" },
      { r: "Summer '26", t: "Billing and Consumption agents, Slack First Sales, Momentum, Tableau MCP, Hosted MCP Servers GA, Flow Orchestration now free" },
    ],
    why: "MCP support is the underrated item — it's the sanctioned path for customers already using non-Agentforce AI tooling, which is an increasingly common objection.",
    links: [
      { kind: "Trailhead", label: "Introduction to Agentforce", url: "https://trailhead.salesforce.com/content/learn/modules/introduction-to-agentforce" },
      { kind: "Trailhead", label: "ARM Trailhead Journey", url: "https://trailhead.salesforce.com/content/learn/trailhead-journey/agentforce-revenue-management" },
      { kind: "Webinar", label: "What's New in Summer '26: ARM", url: "https://www.salesforce.com/events/webinars/summer-26-agentforce-revenue-management-release/" },
      { kind: "Analysis", label: "Summer '26 patterns & MCP (Aleysian)", url: "https://aleysian.com/2026/06/21/salesforce-summer-26-release-patterns-signals-and-what-to-act-on/" },
      { kind: "Announcement", label: "Summer '26 release stories", url: "https://www.salesforce.com/news/stories/summer-2026-product-release-announcement/" },
    ],
  },
  {
    id: 'lib-orders', category: 'Order Mgmt / DRO', title: 'Quote-to-order conversion',
    current: "A single quote can generate multiple orders — split by quote group, by a field on quote lines, or kept as one order. Line item sequencing carries through conversion (pilot) with manual reordering available, and individual order items bill as they're delivered on separate billing schedules.",
    timeline: [
      { r: "Winter '26", t: "Multiple orders from one quote — long-requested CPQ parity item" },
      { r: "Spring '26", t: "Automatic line item sequencing (pilot); First Order Item Billing" },
    ],
    why: "Multi-order-from-quote was a hard blocker for anyone with split fulfillment or multi-entity delivery. Recheck old disqualified opportunities.",
    links: [
      { kind: "Deep dive", label: "Winter '26 multiple orders from a quote", url: "https://thecloudupdate.co/revenue-cloud-winter-26-release-a-deep-dive-into-the-new-features/" },
      { kind: "Deep dive", label: "Spring '26 First Order Item Billing (SOLVD)", url: "https://solvd.cloud/salesforce-spring-26-revenue-cloud-release-highlights/" },
      { kind: "Trailhead", label: "Configure ARM (order-to-cash modules)", url: "https://trailhead.salesforce.com/content/learn/trails/configure-revenue-cloud" },
    ],
  },
  {
    id: 'lib-platform', category: 'Platform', title: 'Context Service & Salesforce Go',
    current: "Context Service has a redesigned mapping UI handling input and sObject mappings on one screen with inline search, Data Cloud data space selection, 2GP packaging support, deployment of deactivated definitions for staged rollout, guided extensibility to prevent mapping conflicts on upgrade, improved Business Rules Engine deployment stability, and design-time filters feeding Prompt Builder templates. Salesforce Go provides guided setup covering Revenue Cloud, Agentforce, Contracts, Document Generation and DRO from the gear menu.",
    timeline: [
      { r: "Winter '26", t: "Salesforce Go introduced — guided Revenue Cloud setup" },
      { r: "Spring '26", t: "Go extends to Agentforce, Contracts, Doc Gen, DRO; Context Service UI redesign, 2GP, data spaces, Prompt Builder integration" },
    ],
    why: "Context Service is the plumbing under pricing, doc gen and AI prompts. Understanding it is what separates an architect from a configurator on RCA projects.",
    links: [
      { kind: "Trailhead", label: "Explore ARM Fundamentals (Context Service, BRE)", url: "https://trailhead.salesforce.com/content/learn/trails/explore-revenue-cloud-fundamentals" },
      { kind: "Deep dive", label: "Spring '26 Context Service enhancements", url: "https://thecloudupdate.co/salesforce-revenue-cloud-spring-26-new-features/" },
      { kind: "Guide", label: "Setting Up Revenue Cloud From Scratch", url: "https://thecloudupdate.co/setting-up-revenue-cloud-from-scratch/" },
    ],
  },
  {
    id: 'lib-strategy', category: 'Strategy / Roadmap', title: 'Product naming & the CPQ end-of-sale timeline',
    current: "Legacy Salesforce CPQ entered End of Sale in March 2025 — no new customers, no new features; existing customers keep licenses, renewals and support, and no End of Life date has been published. Partner consensus points to a 2029–2030 EOL window based on historical cadence. The successor is Revenue Cloud Advanced, native to core and API-first, with the overall suite rebranded Agentforce Revenue Management in Spring '26. Sales Cloud became Agentforce Sales in Summer '26. Migration is a re-implementation, not an upgrade: CPQ-specific objects, custom fields, pricing rules and scripts don't map directly.",
    timeline: [
      { r: "Spring '24", t: "Revenue Cloud → Revenue Lifecycle Management (RLM)" },
      { r: "Winter '25 era", t: "RLM → Revenue Cloud" },
      { r: "March 2025", t: "Legacy CPQ End of Sale announced" },
      { r: "Summer '25", t: "Advanced Configurator GA; RCA positioned as the CPQ successor" },
      { r: "Spring '26", t: "Revenue Cloud → Agentforce Revenue Management" },
      { r: "Summer '26", t: "Sales Cloud → Agentforce Sales" },
    ],
    why: "Get the naming right in front of customers — legacy names still appear in Salesforce docs and partner sites. The EOL ambiguity is also the single most common exec question.",
    links: [
      { kind: "Salesforce", label: "CPQ end-of-life / end-of-sale official page", url: "https://www.salesforce.com/sales/cpq/end-of-life/" },
      { kind: "Reference", label: "Revenue Cloud complete 2026 guide", url: "https://salesforcedictionary.com/blogs/salesforce-revenue-cloud-complete-2026-guide" },
      { kind: "Trailhead", label: "Get to Know Agentforce Revenue Management", url: "https://trailhead.salesforce.com/content/learn/modules/agentforce-revenue-management-quick-look/get-to-know-agentforce-revenue-management" },
      { kind: "Trailhead", label: "Revenue Management Consultant cert prep", url: "https://trailhead.salesforce.com/content/learn/trails/prepare-for-your-salesforce-revenue-cloud-consultant-exam" },
      { kind: "Migration", label: "CPQ \u2192 RCA migration checklist", url: "https://simplementix.com/salesforce-cpq-end-of-sale-migration-checklist/" },
    ],
  },
];

function todayISO() { return new Date().toISOString().slice(0, 10); }
function addDays(d, n) { const x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
function daysUntil(d) { return Math.round((new Date(d + 'T00:00:00') - new Date(todayISO() + 'T00:00:00')) / 86400000); }
function fmtDate(d) { return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [libExpandedId, setLibExpandedId] = useState(null);
  const [tab, setTab] = useState('due');
  const [libFilter, setLibFilter] = useState('All');
  const [form, setForm] = useState({ title: '', category: CATEGORIES[0], notes: '' });

  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get('rca-tracker-items');
        setItems(r ? JSON.parse(r.value) : []);
      } catch { setItems([]); } finally { setLoading(false); }
    })();
  }, []);

  async function persist(next) {
    setItems(next);
    try { await window.storage.set('rca-tracker-items', JSON.stringify(next)); }
    catch { setError('Changes saved locally but not to storage. Reload to check.'); }
  }

  function makeItem({ title, category, notes, libId, links }) {
    const today = todayISO();
    return { id: Date.now().toString() + Math.random().toString(36).slice(2, 6), title, category, notes: notes || '', libId: libId || null, links: links || [], createdAt: today, stage: 0, nextReview: addDays(today, INTERVALS[0]), history: [], mastered: false };
  }

  function addItem() {
    if (!form.title.trim()) return;
    persist([makeItem({ title: form.title.trim(), category: form.category, notes: form.notes.trim() }), ...items]);
    setForm({ title: '', category: CATEGORIES[0], notes: '' });
    setShowForm(false);
  }

  function libNotes(e) {
    return `CURRENT STATE — ${e.current}\n\nWHY IT MATTERS — ${e.why}`;
  }

  function addFromLibrary(entry) {
    if (items.some((i) => i.libId === entry.id)) return;
    persist([makeItem({ title: entry.title, category: entry.category, notes: libNotes(entry), libId: entry.id, links: entry.links }), ...items]);
  }

  function addAllInFilter() {
    const pool = libList.filter((e) => !items.some((i) => i.libId === e.id));
    if (!pool.length) return;
    persist([...pool.map((e) => makeItem({ title: e.title, category: e.category, notes: libNotes(e), libId: e.id, links: e.links })), ...items]);
  }

  function markReviewed(id) {
    persist(items.map((it) => {
      if (it.id !== id) return it;
      const today = todayISO(); const ns = it.stage + 1;
      if (ns >= INTERVALS.length) return { ...it, mastered: true, history: [...it.history, today] };
      return { ...it, stage: ns, nextReview: addDays(today, INTERVALS[ns]), history: [...it.history, today] };
    }));
  }

  function deleteItem(id) { persist(items.filter((it) => it.id !== id)); }

  const due = useMemo(() => items.filter((i) => !i.mastered && daysUntil(i.nextReview) <= 0).sort((a, b) => a.nextReview.localeCompare(b.nextReview)), [items]);
  const upcoming = useMemo(() => items.filter((i) => !i.mastered && daysUntil(i.nextReview) > 0).sort((a, b) => a.nextReview.localeCompare(b.nextReview)), [items]);
  const mastered = useMemo(() => items.filter((i) => i.mastered), [items]);

  const libCategories = useMemo(() => ['All', ...Array.from(new Set(LIBRARY.map((e) => e.category)))], []);
  const libList = useMemo(() => (libFilter === 'All' ? LIBRARY : LIBRARY.filter((e) => e.category === libFilter)), [libFilter]);
  const unaddedCount = libList.filter((e) => !items.some((i) => i.libId === e.id)).length;

  if (loading) return <div className="min-h-screen bg-neutral-950 flex items-center justify-center text-neutral-500 text-sm">Loading tracker…</div>;

  const listToShow = tab === 'due' ? due : tab === 'all' ? [...due, ...upcoming] : mastered;

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 pb-24">
      <div className="sticky top-0 z-20 bg-neutral-950/95 backdrop-blur border-b border-neutral-800 px-4 pt-5 pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-lg font-semibold tracking-tight">Revenue Cloud Learning Tracker</h1>
            <p className="text-xs text-neutral-500 mt-0.5">Spaced repetition · 1 / 3 / 7 / 14 days</p>
          </div>
          {tab !== 'library' && (
            <button onClick={() => setShowForm((s) => !s)} className="flex items-center gap-1 bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium px-3 py-2 rounded-full shrink-0">
              <Plus size={16} /> Add
            </button>
          )}
        </div>
        <div className="flex gap-1.5 mt-3">
          <Pill label="Due" value={due.length} accent="#F87171" active={tab === 'due'} onClick={() => setTab('due')} />
          <Pill label="Active" value={due.length + upcoming.length} accent="#60A5FA" active={tab === 'all'} onClick={() => setTab('all')} />
          <Pill label="Mastered" value={mastered.length} accent="#4ADE80" active={tab === 'mastered'} onClick={() => setTab('mastered')} />
          <Pill label="Library" value={LIBRARY.length} accent="#2DD4BF" active={tab === 'library'} onClick={() => setTab('library')} icon />
        </div>
      </div>

      {error && <div className="mx-4 mt-3 text-xs text-amber-400 bg-amber-950/30 border border-amber-900/60 rounded-lg px-3 py-2">{error}</div>}

      {showForm && tab !== 'library' && (
        <div className="mx-4 mt-4 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-3">
          <input autoFocus value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="What did you learn?" className="w-full bg-neutral-800 text-sm rounded-lg px-3 py-2.5 outline-none focus:ring-1 focus:ring-teal-600 placeholder:text-neutral-500" />
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button key={c} onClick={() => setForm({ ...form, category: c })} className="text-[11px] px-2.5 py-1 rounded-full border"
                style={{ borderColor: form.category === c ? CATEGORY_COLORS[c] : '#404040', backgroundColor: form.category === c ? CATEGORY_COLORS[c] + '22' : 'transparent', color: form.category === c ? CATEGORY_COLORS[c] : '#a3a3a3' }}>{c}</button>
            ))}
          </div>
          <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes, source, objection-handling angle…" rows={2} className="w-full bg-neutral-800 text-sm rounded-lg px-3 py-2.5 outline-none focus:ring-1 focus:ring-teal-600 placeholder:text-neutral-500 resize-none" />
          <div className="flex gap-2 justify-end">
            <button onClick={() => setShowForm(false)} className="text-xs text-neutral-400 px-3 py-2">Cancel</button>
            <button onClick={addItem} disabled={!form.title.trim()} className="text-xs bg-teal-600 disabled:bg-neutral-700 disabled:text-neutral-500 text-white font-medium px-4 py-2 rounded-lg">Start tracking</button>
          </div>
        </div>
      )}

      {tab === 'library' ? (
        <div className="mt-4">
          <div className="px-4">
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-teal-400 text-xs font-medium mb-1.5">
                <Library size={14} /> Two years of releases, deduplicated
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Winter '25 (252) through Summer '26 (262), grouped by capability rather than by release. Each entry opens with where the feature stands today, then the release-by-release path that got it there.
              </p>
            </div>
          </div>

          <div className="px-4 mt-3 flex gap-1.5 overflow-x-auto pb-1 -mx-0" style={{ scrollbarWidth: 'none' }}>
            {libCategories.map((c) => (
              <button key={c} onClick={() => setLibFilter(c)} className="text-[11px] px-2.5 py-1.5 rounded-full border whitespace-nowrap shrink-0"
                style={{ borderColor: libFilter === c ? (CATEGORY_COLORS[c] || '#2DD4BF') : '#333', backgroundColor: libFilter === c ? (CATEGORY_COLORS[c] || '#2DD4BF') + '22' : 'transparent', color: libFilter === c ? (CATEGORY_COLORS[c] || '#2DD4BF') : '#a3a3a3' }}>{c}</button>
            ))}
          </div>

          {unaddedCount > 0 && (
            <div className="px-4 mt-2">
              <button onClick={addAllInFilter} className="w-full flex items-center justify-center gap-1.5 bg-neutral-900 border border-teal-800 hover:border-teal-600 text-teal-400 text-xs font-medium py-2.5 rounded-xl">
                <Zap size={13} /> Add {unaddedCount} {libFilter === 'All' ? '' : libFilter + ' '}{unaddedCount === 1 ? 'entry' : 'entries'} to review queue
              </button>
            </div>
          )}

          <div className="px-4 mt-3 space-y-2">
            {libList.map((e) => {
              const added = items.some((i) => i.libId === e.id);
              const open = libExpandedId === e.id;
              return (
                <div key={e.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden">
                  <button onClick={() => setLibExpandedId(open ? null : e.id)} className="w-full text-left px-4 py-3 flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: CATEGORY_COLORS[e.category] }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium leading-snug">{e.title}</p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-[11px] text-neutral-500">{e.category}</span>
                        <span className="text-[11px] text-neutral-600">·</span>
                        <span className="text-[11px] text-neutral-500">{e.timeline.length} release{e.timeline.length !== 1 ? 's' : ''}</span>
                        {added && <span className="text-[11px] text-teal-400 flex items-center gap-0.5"><Check size={10} /> tracking</span>}
                      </div>
                    </div>
                    {open ? <ChevronUp size={16} className="text-neutral-500 mt-1" /> : <ChevronDown size={16} className="text-neutral-500 mt-1" />}
                  </button>

                  {open && (
                    <div className="px-4 pb-4 border-t border-neutral-800/60">
                      <div className="mt-3">
                        <p className="text-[10px] uppercase tracking-widest text-teal-500 font-semibold mb-1.5">Where it stands now</p>
                        <p className="text-xs text-neutral-300 leading-relaxed">{e.current}</p>
                      </div>

                      <div className="mt-4">
                        <p className="text-[10px] uppercase tracking-widest text-neutral-500 font-semibold mb-2">How it got here</p>
                        <div className="space-y-2.5">
                          {e.timeline.map((t, i) => (
                            <div key={i} className="flex gap-2.5">
                              <div className="flex flex-col items-center shrink-0 pt-1">
                                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: i === e.timeline.length - 1 ? CATEGORY_COLORS[e.category] : '#525252' }} />
                                {i < e.timeline.length - 1 && <div className="w-px flex-1 bg-neutral-800 mt-1" />}
                              </div>
                              <div className="pb-0.5">
                                <p className="text-[11px] font-semibold" style={{ color: i === e.timeline.length - 1 ? CATEGORY_COLORS[e.category] : '#a3a3a3' }}>{t.r}</p>
                                <p className="text-[11px] text-neutral-400 leading-relaxed mt-0.5">{t.t}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 bg-neutral-950/60 border border-neutral-800 rounded-xl p-3">
                        <p className="text-[10px] uppercase tracking-widest text-amber-500 font-semibold mb-1">GTM angle</p>
                        <p className="text-[11px] text-neutral-300 leading-relaxed">{e.why}</p>
                      </div>

                      {e.links && e.links.length > 0 && (
                        <div className="mt-4">
                          <p className="text-[10px] uppercase tracking-widest text-neutral-500 font-semibold mb-2">Training &amp; docs</p>
                          <div className="space-y-1.5">
                            {e.links.map((l, i) => <LinkRow key={i} link={l} />)}
                          </div>
                        </div>
                      )}

                      <button onClick={() => addFromLibrary(e)} disabled={added}
                        className="mt-3 w-full flex items-center justify-center gap-1.5 text-xs font-medium py-2.5 rounded-lg disabled:bg-neutral-800 disabled:text-neutral-500 bg-teal-600 hover:bg-teal-500 text-white">
                        {added ? <><Check size={14} /> In your review queue</> : <><ArrowRight size={14} /> Add to review queue</>}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="px-4 mt-4 space-y-2">
          {listToShow.length === 0 && (
            <div className="text-center py-16 text-neutral-500">
              {tab === 'due' && <><Check size={28} className="mx-auto mb-2 opacity-40" /><p className="text-sm">Nothing due today.</p></>}
              {tab === 'all' && <><BookOpen size={28} className="mx-auto mb-2 opacity-40" /><p className="text-sm">Nothing tracked yet. Open the Library tab to pull in release features.</p></>}
              {tab === 'mastered' && <><Award size={28} className="mx-auto mb-2 opacity-40" /><p className="text-sm">Nothing has finished the full cycle yet.</p></>}
            </div>
          )}
          {listToShow.map((it) => {
            const isDue = !it.mastered && daysUntil(it.nextReview) <= 0;
            const open = expandedId === it.id;
            return (
              <div key={it.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden">
                <button onClick={() => setExpandedId(open ? null : it.id)} className="w-full text-left px-4 py-3 flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: CATEGORY_COLORS[it.category] || '#9CA3AF' }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-snug">{it.title}</p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-[11px] text-neutral-500">{it.category}</span>
                      {it.mastered ? <span className="text-[11px] text-emerald-400 flex items-center gap-1"><Award size={11} /> Mastered</span>
                        : isDue ? <span className="text-[11px] text-red-400 flex items-center gap-1"><Clock size={11} /> Due {daysUntil(it.nextReview) === 0 ? 'today' : `${-daysUntil(it.nextReview)}d ago`}</span>
                        : <span className="text-[11px] text-neutral-500 flex items-center gap-1"><Clock size={11} /> {fmtDate(it.nextReview)}</span>}
                      <span className="text-[11px] text-neutral-600">{it.history.length}/4</span>
                    </div>
                  </div>
                  {open ? <ChevronUp size={16} className="text-neutral-500 mt-1" /> : <ChevronDown size={16} className="text-neutral-500 mt-1" />}
                </button>
                {open && (
                  <div className="px-4 pb-4 pt-1 border-t border-neutral-800/60">
                    {it.notes && <p className="text-xs text-neutral-400 leading-relaxed mb-3 whitespace-pre-line">{it.notes}</p>}
                    {it.links && it.links.length > 0 && (
                      <div className="mb-3">
                        <p className="text-[10px] uppercase tracking-widest text-neutral-500 font-semibold mb-2">Training &amp; docs</p>
                        <div className="space-y-1.5">{it.links.map((l, i) => <LinkRow key={i} link={l} />)}</div>
                      </div>
                    )}
                    <div className="flex gap-2">
                      {!it.mastered && (
                        <button onClick={() => markReviewed(it.id)} className="flex-1 flex items-center justify-center gap-1.5 bg-teal-600 hover:bg-teal-500 text-white text-xs font-medium py-2 rounded-lg">
                          <Check size={14} /> Reviewed — schedule next
                        </button>
                      )}
                      <button onClick={() => deleteItem(it.id)} className="flex items-center justify-center bg-neutral-800 hover:bg-red-950 text-neutral-400 hover:text-red-400 text-xs px-3 py-2 rounded-lg">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Pill({ label, value, accent, active, onClick, icon }) {
  return (
    <button onClick={onClick} className="flex-1 rounded-xl px-1.5 py-2 text-center border" style={{ borderColor: active ? accent : '#262626', backgroundColor: active ? accent + '18' : '#171717' }}>
      <div className="text-base font-semibold flex items-center justify-center gap-1" style={{ color: active ? accent : '#e5e5e5' }}>
        {icon && <Library size={13} />}{value}
      </div>
      <div className="text-[10px] text-neutral-500 mt-0.5">{label}</div>
    </button>
  );
}

const KIND_COLORS = {
  'Trailhead': '#22C55E',
  'Release notes': '#0EA5E9',
  'Guide': '#F59E0B',
  'Deep dive': '#A78BFA',
  'Video': '#EF4444',
  'Webinar': '#EC4899',
  'Salesforce': '#38BDF8',
  'Troubleshooting': '#F97316',
  'Analysis': '#14B8A6',
  'Announcement': '#FBBF24',
  'Reference': '#94A3B8',
  'Migration': '#FB7185',
};

function LinkRow({ link }) {
  const color = KIND_COLORS[link.kind] || '#9CA3AF';
  return (
    <a href={link.url} target="_blank" rel="noopener noreferrer"
      className="flex items-start gap-2 bg-neutral-950/60 hover:bg-neutral-800/60 border border-neutral-800 rounded-lg px-2.5 py-2 transition-colors">
      <span className="text-[9px] uppercase tracking-wide font-semibold px-1.5 py-0.5 rounded shrink-0 mt-0.5"
        style={{ color, backgroundColor: color + '1F' }}>{link.kind}</span>
      <span className="text-[11px] text-neutral-300 leading-snug flex-1 min-w-0">{link.label}</span>
      <ExternalLink size={11} className="text-neutral-600 shrink-0 mt-1" />
    </a>
  );
}
