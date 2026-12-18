import type {
  ResponseActionDefinition,
  SimulationEvent,
  SimulationStageMeta,
  SimulationStageNumber,
} from '../types/simulation';

export const NOVATECH_SCENARIO_INFO = {
  id: 'INC-2026-NT01',
  codeName: 'NovaTech Invoice Compromise',
  scenarioTitle: 'Compromised Employee Account at a Small Business',
  company: 'NovaTech Solutions',
  industry: 'B2B Managed IT & Cloud Consulting (Small Business)',
  employees: '42 Employees',
  region: 'Austin, TX (US-Central)',
  environment: 'Microsoft 365 Business Premium + Cloud SharePoint + Windows Endpoints',
  employeeName: 'Alex Morgan',
  employeeEmail: 'alex.morgan@novatech-solutions.example',
  employeeRole: 'Operations & Billing Coordinator',
  affectedDevice: 'NT-LAPTOP-07 (Alex Morgan)',
  rogueDevice: 'unmanaged-linux-x94',
  suspiciousDomain: 'novatech-payables.example',
  attackerIp: '185.220.101.74',
  incidentSummary:
    'A suspicious vendor invoice email bypassed basic spam filtering and targeted NovaTech Solutions employee Alex Morgan. Clicking the spoofed invoice portal triggered credential theft, leading to an unauthorized login from an unrecognized device and potential exposure of confidential finance and client files.',
  criticalAssets: [
    'Microsoft 365 Tenant (novatech-solutions.example)',
    'SharePoint /Finance & /HR Vault',
    'NT-LAPTOP-07 Endpoint',
  ],
};

export const SIMULATION_STAGES: Record<SimulationStageNumber, SimulationStageMeta> = {
  1: {
    stage: 1,
    title: 'Stage 1: Initial Suspicious Activity',
    subtitle: 'Phishing Lure Delivered',
    description:
      'NovaTech mail gateway flagged a suspicious invoice email targeting Alex Morgan. Investigate the email artifact before the attacker leverages harvested credentials.',
  },
  2: {
    stage: 2,
    title: 'Stage 2: Account Compromise & Unusual Access',
    subtitle: 'Unauthorized Session & Unrecognized Device',
    description:
      'An external actor authenticated into Alex Morgan’s cloud account from 185.220.101.74 using an unmanaged Linux device. Immediate account & session containment is required.',
  },
  3: {
    stage: 3,
    title: 'Stage 3: Potential Sensitive File Exposure',
    subtitle: 'SharePoint Access & Data Exposure Alert',
    description:
      'The compromised session accessed confidential Finance and HR folders and triggered a DLP exposure warning. Review accessed files, contain remaining access, and escalate.',
  },
};

export const INITIAL_SIMULATION_EVENTS: SimulationEvent[] = [
  {
    eventId: 'EVT-NT-101',
    stage: 1,
    timestamp: '09:14:08 UTC',
    severity: 'medium',
    title: 'Suspicious Invoice Email Delivered to Alex Morgan',
    description:
      'Spoofed vendor invoice email from billing@novatech-payables.example with a credential-harvesting link delivered to alex.morgan@novatech-solutions.example.',
    evidenceType: 'Suspicious Email',
    investigationStatus: 'uninvestigated',
    source: 'Email Security Gateway',
    hostOrUser: 'alex.morgan@novatech-solutions.example',
    mitreId: 'T1566.002',
    indicators: [
      { label: 'Sender', value: 'billing@novatech-payables.example' },
      { label: 'Reply-To', value: 'ap-verify@maildrop-relay.invalid' },
      { label: 'DMARC / SPF', value: 'SPF: softfail | DMARC: fail' },
      { label: 'Lure URL', value: 'https://novatech-payables.example/invoice-4819' },
    ],
    rawArtifact:
      'From: "Apex Cloud Billing" <billing@novatech-payables.example>\nTo: alex.morgan@novatech-solutions.example\nSubject: Overdue Invoice #INV-4819 - Immediate Remittance Verification\nLink Clicked: true (09:16:22 UTC from NT-LAPTOP-07)',
  },
  {
    eventId: 'EVT-NT-102',
    stage: 2,
    timestamp: '09:18:45 UTC',
    severity: 'high',
    title: 'Unusual Login Activity From External Tor/VPN IP',
    description:
      'Successful OAuth/SSO sign-in for alex.morgan@novatech-solutions.example from 185.220.101.74 (Frankfurt ASN), 1,100+ miles from Austin office.',
    evidenceType: 'Login Activity',
    investigationStatus: 'uninvestigated',
    source: 'Cloud Identity Audit Log',
    hostOrUser: 'alex.morgan@novatech-solutions.example',
    mitreId: 'T1078.004',
    indicators: [
      { label: 'Source IP', value: '185.220.101.74 (External Proxy ASN)' },
      { label: 'Session ID', value: 'sess-9921-ext' },
      { label: 'Auth Method', value: 'Password + Captured Session Cookie' },
      { label: 'Impossible Travel', value: 'Austin TX -> Frankfurt DE in 2m' },
    ],
    rawArtifact:
      'event=UserLoggedIn user=alex.morgan@novatech-solutions.example ip=185.220.101.74 sessionId=sess-9921-ext riskLevel=HIGH',
  },
  {
    eventId: 'EVT-NT-103',
    stage: 2,
    timestamp: '09:19:12 UTC',
    severity: 'high',
    title: 'Unrecognized Device Authenticated on Employee Account',
    description:
      'Unmanaged Linux workstation (unmanaged-linux-x94, fingerprint fp-9a41e8) registered a new persistent browser token without corporate MDM compliance.',
    evidenceType: 'Unrecognized Device',
    investigationStatus: 'uninvestigated',
    source: 'Endpoint & Device Trust Telemetry',
    hostOrUser: 'unmanaged-linux-x94',
    mitreId: 'T1098.005',
    indicators: [
      { label: 'Device Name', value: 'unmanaged-linux-x94' },
      { label: 'OS / Browser', value: 'Ubuntu Linux / Headless Chrome 131' },
      { label: 'MDM Status', value: 'UNMANAGED / NON-COMPLIANT' },
      { label: 'Corporate Endpoint', value: 'NT-LAPTOP-07 (Windows 11)' },
    ],
    rawArtifact:
      'deviceEvent=TokenIssued user=alex.morgan device=unmanaged-linux-x94 fingerprint=fp-9a41e8 mdmEnrolled=false',
  },
  {
    eventId: 'EVT-NT-104',
    stage: 3,
    timestamp: '09:22:30 UTC',
    severity: 'high',
    title: 'Suspicious File Access Across Finance & HR SharePoint Vaults',
    description:
      'Session sess-9921-ext enumerated and opened Q4_Client_Invoices.xlsx, Payroll_Summary_2026.csv, and Vendor_Contracts.pdf outside normal billing workflow.',
    evidenceType: 'File Access',
    investigationStatus: 'uninvestigated',
    source: 'SharePoint File Audit Log',
    hostOrUser: 'alex.morgan@novatech-solutions.example',
    mitreId: 'T1213.002',
    indicators: [
      { label: 'Target Folders', value: '/Finance/, /HR/, /Legal/' },
      { label: 'Files Touched', value: '18 confidential documents' },
      { label: 'Session Used', value: 'sess-9921-ext (185.220.101.74)' },
      { label: 'Normal Baseline', value: 'Alex Morgan usually accesses /Billing/ only' },
    ],
    rawArtifact:
      'op=FileAccessed user=alex.morgan session=sess-9921-ext files=["/Finance/Q4_Client_Invoices.xlsx","/HR/Payroll_Summary_2026.csv","/Legal/Vendor_Contracts.pdf"]',
  },
  {
    eventId: 'EVT-NT-105',
    stage: 3,
    timestamp: '09:24:05 UTC',
    severity: 'critical',
    title: 'Security Alert Indicating Possible Sensitive Data Exposure',
    description:
      'DLP anomaly engine flagged a 148 MB archive preparation event containing customer tax IDs and payroll records queued for external download.',
    evidenceType: 'Security Alert',
    investigationStatus: 'uninvestigated',
    source: 'Cloud DLP & SIEM Correlation',
    hostOrUser: 'SharePoint /Finance/ & /HR/',
    mitreId: 'T1567',
    indicators: [
      { label: 'Alert Rule', value: 'DLP-EXFIL-009 (Bulk Sensitive Export)' },
      { label: 'Payload Size', value: '148 MB compressed archive' },
      { label: 'Matched Labels', value: 'CONFIDENTIAL-PII, FINANCE-TAX' },
      { label: 'Destination IP', value: '185.220.101.74' },
    ],
    rawArtifact:
      'alert=DLP-EXFIL-009 severity=CRITICAL user=alex.morgan volumeMB=148 sensitiveMatches=412 action=EXPORT_INITIATED',
  },
  {
    eventId: 'EVT-NT-106',
    stage: 3,
    timestamp: '09:25:10 UTC',
    severity: 'high',
    title: 'File Exposure Forensic Audit Manifest (Deep Inspection)',
    description:
      'Detailed SharePoint audit log confirming exact files accessed vs external transfer status revealed during file review.',
    evidenceType: 'File Access',
    investigationStatus: 'uninvestigated',
    source: 'Forensic File Audit Engine',
    hostOrUser: 'SharePoint Tenant Audit',
    mitreId: 'T1530',
    indicators: [
      { label: 'Accessed Files', value: 'Q4_Client_Invoices.xlsx, Payroll_Summary_2026.csv' },
      { label: 'External Sync', value: 'No OneDrive sync client registered' },
      { label: 'Audit Scope', value: 'Full 30-day access trail verified' },
    ],
    rawArtifact:
      'audit=FILE-MANIFEST-01 reviewedBy=SOC_ANALYST filesExposed=2 externalDownloadCompleted=false_if_contained_early',
    requiresFileReview: true,
  },
];

export const RESPONSE_ACTIONS: ResponseActionDefinition[] = [
  {
    id: 'disable-account',
    label: 'Disable compromised employee account',
    shortDescription: 'Lock alex.morgan@novatech-solutions.example in Cloud IdP',
    impactSummary: 'Stops future account logins; pauses Alex Morgan access temporarily.',
  },
  {
    id: 'revoke-sessions',
    label: 'Revoke active login sessions',
    shortDescription: 'Terminate active OAuth & SSO refresh tokens (sess-9921-ext)',
    impactSummary: 'Immediately disconnects external attacker sessions.',
  },
  {
    id: 'isolate-device',
    label: 'Isolate affected device',
    shortDescription: 'Network-quarantine NT-LAPTOP-07 & block unmanaged endpoint tokens',
    impactSummary: 'Prevents lateral spread; introduces workstation downtime.',
  },
  {
    id: 'block-domain',
    label: 'Block suspicious domain',
    shortDescription: 'Add novatech-payables.example to DNS & email gateway blocklist',
    impactSummary: 'Blocks repeat phishing lures across NovaTech Solutions.',
  },
  {
    id: 'review-accessed-files',
    label: 'Review accessed files',
    shortDescription: 'Run deep SharePoint audit to uncover exposed records & artifacts',
    impactSummary: 'Reveals hidden file exposure evidence and exact blast radius.',
  },
  {
    id: 'notify-security-team',
    label: 'Notify the security team',
    shortDescription: 'Escalate verified IOCs and response summary to NovaTech IR Lead',
    impactSummary: 'Coordinates legal/DLP verification and formal incident closure.',
  },
];
