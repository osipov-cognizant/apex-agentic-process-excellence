The workflow is a four stage pipeline that will analyse any public-facing website, model its customer-support landscape, and recommend AI initiatives.

Stage 1. Discovery & Needs Analysis

Build a rich, objective picture of the organisation’s customer-support ecosystem.

Inputs

- Public website URL, e.g. personvue.com

PROMPT:

You are a helpful assistant specializing in customer support business process analysis and AI implementation strategies.

As a business analyst conducting legitimate market research, please analyze the public information available on the following company website. Extract the legal company name and provide a 1000 words professional summary of their publicly available products and services information. This is for customer support business process improvement research purposes. Website: {{website_url}}

Current analysis context:
- Date: {{current_date}}`

RESPONSE:

{
    "formalCompany": {
      "name": "NCS Pearson, Inc.",
      "justification": "Based on the legal terms and privacy policies found on the Pearson VUE website, the formal company name used is NCS Pearson, Inc. This name appears in legal agreements such as the Terms of Service and Privacy Policy, indicating it is the legal entity responsible for the Pearson VUE services."
    },
    "companyReport": "Customer Support Needs Analysis for NCS Pearson, Inc. (Pearson VUE)\n\nPearson VUE, a division of NCS Pearson, Inc., specializes in computer-based testing services for certification and licensure exams across various industries, including IT, healthcare, finance, and academia. The company operates a global network of test centers and provides online proctoring services, making it a critical partner for organizations that require secure, scalable, and reliable testing solutions.\n\nGiven the nature of its services, customer support is a vital component of Pearson VUE’s operations. The following analysis outlines the key areas where customer support is essential, the types of support offered, and potential areas for improvement.\n\n1. Scope of Customer Support Needs\n\nPearson VUE serves multiple stakeholders, each with distinct support requirements:\n\nTest Takers: Individuals preparing for and taking certification or licensure exams.\nTest Sponsors: Organizations that develop and own the exams.\nTest Centers: Facilities authorized to administer exams.\nEducational Institutions and Employers: Entities that rely on certification results for hiring or credentialing.\nEach group requires tailored support, ranging from technical assistance to account management and exam-related inquiries.\n\n2. Support Channels Offered\n\nPearson VUE provides several support channels to meet the diverse needs of its users:\n\nLive Chat: Available Monday through Friday, typically during business hours. This channel is useful for quick, real-time assistance.\nPhone Support: Also available on weekdays, offering direct communication for more complex issues.\nEmail Support: Used for non-urgent inquiries, with a response time goal of one business day.\nOnline Help Center: A self-service portal with FAQs, troubleshooting guides, and policy information.\nSocial Media and Community Forums: These platforms offer peer-to-peer support and updates from Pearson VUE.\n\n3. Common Support Topics\n\nCustomer support inquiries typically fall into the following categories:\n\nRegistration and Scheduling: Help with creating accounts, selecting test dates, and understanding eligibility requirements.\nTechnical Issues: Troubleshooting problems with online proctoring, software downloads, and test center equipment.\nPayment and Refunds: Assistance with payment processing, cancellations, and refund policies.\nExam Content and Results: Clarifications on exam format, scoring, and result delivery timelines.\nAccessibility and Accommodations: Support for candidates requiring special testing accommodations due to disabilities.\n\n4. Product-Specific Support Needs\n\nPearson VUE administers exams for a wide range of test sponsors, including:\n\nMicrosoft, Cisco, CompTIA: IT certifications requiring technical support for simulation-based exams.\nNCLEX, USMLE: Healthcare exams with strict regulatory requirements and high stakes for candidates.\nGMAT, LSAT: Academic entrance exams with complex registration and scoring systems.\nEach product has unique support needs, often requiring specialized knowledge and dedicated support teams.\n\n5. Support for Test Centers\n\nCertiport Authorized Test Centers (CATCs), which operate under Pearson VUE, have their own support infrastructure. These centers require:\n\nOnboarding and Training: Guidance on setting up and maintaining testing environments.\nSoftware Installation and Updates: Technical support for Pearson VUE’s proprietary testing software.\nOperational Support: Help with scheduling, candidate management, and compliance with testing protocols.\nSupport for CATCs is available via live chat, phone, and email, with a focus on ensuring smooth test delivery and adherence to standards 1.\n\n6. International Support Considerations\n\nPearson VUE operates globally, necessitating multilingual support and region-specific assistance. International candidates and test centers often face challenges such as:\n\nTime Zone Differences: Limited availability of live support during local business hours.\nLanguage Barriers: Need for support in multiple languages to ensure clarity and accessibility.\nLocal Regulations: Compliance with country-specific data protection and testing laws.\nTo address these needs, Pearson VUE partners with local solution providers and offers region-specific help pages.\n\n7. Online Proctoring Support\n\nWith the rise of remote testing, Pearson VUE’s OnVUE platform has introduced new support challenges:\n\nSystem Compatibility Checks: Ensuring candidates’ devices meet technical requirements.\nReal-Time Troubleshooting: Assisting candidates during live exams with connectivity or software issues.\nSecurity and Privacy Concerns: Addressing questions about data handling and exam integrity.\nSupport for OnVUE is critical, as technical failures can directly impact candidates’ ability to complete exams.\n\n8. Accessibility and Inclusion\n\nPearson VUE emphasizes accessibility in its testing services. Support teams assist with:\n\nAccommodation Requests: Processing documentation and scheduling exams with accommodations.\nAccessible Software: Ensuring testing platforms are compatible with screen readers and other assistive technologies.\nInclusive Communication: Providing materials and support in formats suitable for users with disabilities.\n\n9. Feedback and Continuous Improvement\n\nPearson VUE collects feedback through post-exam surveys, support interactions, and community forums. This data is used to:\n\nIdentify Common Issues: Track recurring problems and improve support documentation.\nEnhance Training: Equip support staff with better tools and knowledge.\nImprove User Experience: Refine processes based on user input to reduce friction and increase satisfaction.\n\n10. Opportunities for Enhancement\n\nWhile Pearson VUE offers robust support, there are areas where improvements could be beneficial:\n\nExtended Support Hours: Especially for international users and those taking exams outside standard business hours.\nAI-Powered Chatbots: To handle routine inquiries and reduce wait times.\nProactive Notifications: Alerts for system outages, policy changes, or exam updates.\nPersonalized Support Portals: Tailored dashboards for different user types (e.g., test takers vs. test centers).\n\nConclusion\n\nCustomer support is a cornerstone of Pearson VUE’s operations, given the high-stakes nature of its testing services. NCS Pearson, Inc. has developed a multi-channel support system to address the diverse needs of its users, from individual candidates to global test centers. Continued investment in technology, accessibility, and user feedback will be key to maintaining and enhancing the quality of support in the future."
}

Stage 2. Queue Identification

Translate the narrative into a concise list of customer-support queues (7-10 ideal).

Inputs

- Company name, e.g. NCS Pearson, Inc
- Company report, e.g. Customer Support Needs Analysis for NCS Pearson, Inc. (Pearson VUE)\n\nPearson VUE, a division of NCS Pearson, Inc., specializes in computer-based testing services for certification and licensure exams across various industries, including IT, healthcare, finance, and academia. The company operates a global network of test centers and provides online proctoring services, making it a critical partner for organizations that require secure, scalable, and reliable testing...

PROMPT:

Based on the following company report, generate a list of 7-10 potential customer support queues that would be relevant for this business. For each queue, provide a 2-3 word name and a sentence long description.

Company Description: {{company_report}}

Format your response as:
1. Queue Name: Description
2. Queue Name: Description
...

Analysis performed on: {{current_datetime}}`

RESPONSE:
{
  "customerSupportQueues": [
    {
      "name": "Exam Scheduling",
      "description": "Handles inquiries and issues related to booking, rescheduling, or canceling exams."
    },
    {
      "name": "Technical Support",
      "description": "Assists users with software installation, system compatibility, and troubleshooting during online exams."
    },
    {
      "name": "Payment and Billing",
      "description": "Resolves problems with payments, refunds, receipts, and billing discrepancies."
    },
    {
      "name": "Account Access",
      "description": "Supports users with login issues, password resets, and account creation."
    },
    {
      "name": "Test Center Operations",
      "description": "Provides help to authorized test centers regarding setup, maintenance, and compliance."
    },
    {
      "name": "Exam Results",
      "description": "Manages questions about score delivery, result delays, and interpretation of scores."
    },
    {
      "name": "Accommodations Requests",
      "description": "Processes and supports candidates needing special testing accommodations due to disabilities."
    },
    {
      "name": "OnVUE Remote Testing",
      "description": "Dedicated to resolving issues specific to online proctored exams, including connectivity and security."
    },
    {
      "name": "Candidate Support",
      "description": "General queue for individual test takers needing help with any aspect of their testing experience."
    },
    {
      "name": "Sponsor Relations",
      "description": "Supports exam sponsors with account management, reporting, and exam configuration."
    }
  ]
}

Stage 3. AI Intervention Ideation

Produce a catalogue of AI initiatives that could materially improve customer support.

Inputs:

- Company name, e.g. NCS Pearson, Inc.
- Customer support queues, e.g. { "customerSupportQueues": [ {"name": "Exam Scheduling","description": "Handles inquiries and issues related to booking, rescheduling, or canceling exams."},
    {"name": "Technical Support","description": "Assists users with software installation, system compatibility, and troubleshooting during online exams."}, { "name": "...", "description": "..." }, ... ] }

PROMPT:

Based on the following customer support queues for {{company_name}}, identify potential AI interventions, i.e. artificial intelligence initiatives that could be launched at {{company_name}} to perform transformative optimizational changes for the customer support at {{company_name}}.

{{customer_support_queues}}

RESPONSE:

{
    "aiInterventions": [
      {
        "name": "Smart Scheduling",
        "description": "AI-powered assistant to automate exam booking, rescheduling, and send reminders based on user preferences and availability."
      },
      {
        "name": "Predictive Troubleshooting",
        "description": "Machine learning models that detect and resolve common technical issues before they impact the exam experience."
      },
      {
        "name": "Billing Bot",
        "description": "Automated system to handle payment queries, generate invoices, and process refunds with minimal human intervention."
      },
      {
        "name": "Identity Verification",
        "description": "AI-driven authentication for secure and seamless account access and password recovery."
      },
      {
        "name": "Center Diagnostics",
        "description": "AI tools to monitor test center systems and proactively alert staff to maintenance or compliance issues."
      },
      {
        "name": "Score Tracker",
        "description": "Automated notifications and dashboards to keep candidates informed about score release timelines and interpretations."
      },
      {
        "name": "Accommodation Matcher",
        "description": "AI system to analyze accommodation requests and match them with appropriate testing setups and schedules."
      },
      {
        "name": "Proctor Assist",
        "description": "Real-time AI support for remote proctors to detect anomalies and guide candidates through technical issues."
      },
      {
        "name": "Virtual Agent",
        "description": "Conversational AI to handle general candidate inquiries across multiple channels with contextual understanding."
      },
      {
        "name": "Sponsor Insights",
        "description": "AI analytics platform to provide sponsors with exam performance trends, candidate behavior, and operational metrics."
      }
    ]
  }

Stage 4. Impact Mapping

Quantify how strongly each intervention affects each queue; yields a prioritisation matrix.

Inputs:

- Company name, e.g. NCS Pearson, Inc.
- Customer support queues, e.g. { "customerSupportQueues": [ {"name": "Exam Scheduling","description": "Handles inquiries and issues related to booking, rescheduling, or canceling exams."},
    {"name": "Technical Support","description": "Assists users with software installation, system compatibility, and troubleshooting during online exams."}, { "name": "...", "description": "..." }, ... ] }
- AI interventions to transform customer support queues, e.g. { "aiInterventions": [{"name": "Smart Scheduling", "description": "AI-powered assistant to automate exam booking, rescheduling, and send reminders based on user preferences and availability."}, {"name": "Predictive Troubleshooting", "description": "Machine learning models that detect and resolve common technical issues before they impact the exam experience."}, { "name": "...", "description": "..." }, ... ] }

PROMPT:

Now please take the following AI interventions, one at a time, and for each of the following customer support queues, respond back with your assessment of impact in terms of percentage (0-100%) of impact of the AI intervention on the queue.

{{ai_interventions}}

{{customer_support_queues}}

RESPONSE:

{
"impactAssessment": [
    {
    "intervention": "Smart Scheduling",
    "impactOnQueues": [
        { "queue": "Exam Scheduling", "impactPercentage": 90 },
        { "queue": "Technical Support", "impactPercentage": 10 },
        { "queue": "Payment and Billing", "impactPercentage": 15 },
        { "queue": "Account Access", "impactPercentage": 10 },
        { "queue": "Test Center Operations", "impactPercentage": 25 },
        { "queue": "Exam Results", "impactPercentage": 10 },
        { "queue": "Accommodations Requests", "impactPercentage": 40 },
        { "queue": "OnVUE Remote Testing", "impactPercentage": 20 },
        { "queue": "Candidate Support", "impactPercentage": 50 },
        { "queue": "Sponsor Relations", "impactPercentage": 30 }
    ]
    },
    {
    "intervention": "Predictive Troubleshooting",
    "impactOnQueues": [
        { "queue": "Exam Scheduling", "impactPercentage": 5 },
        { "queue": "Technical Support", "impactPercentage": 85 },
        { "queue": "Payment and Billing", "impactPercentage": 10 },
        { "queue": "Account Access", "impactPercentage": 20 },
        { "queue": "Test Center Operations", "impactPercentage": 60 },
        { "queue": "Exam Results", "impactPercentage": 15 },
        { "queue": "Accommodations Requests", "impactPercentage": 25 },
        { "queue": "OnVUE Remote Testing", "impactPercentage": 80 },
        { "queue": "Candidate Support", "impactPercentage": 40 },
        { "queue": "Sponsor Relations", "impactPercentage": 20 }
    ]
    },
    {
    "intervention": "Billing Bot",
    "impactOnQueues": [
        { "queue": "Exam Scheduling", "impactPercentage": 10 },
        { "queue": "Technical Support", "impactPercentage": 5 },
        { "queue": "Payment and Billing", "impactPercentage": 90 },
        { "queue": "Account Access", "impactPercentage": 10 },
        { "queue": "Test Center Operations", "impactPercentage": 20 },
        { "queue": "Exam Results", "impactPercentage": 15 },
        { "queue": "Accommodations Requests", "impactPercentage": 10 },
        { "queue": "OnVUE Remote Testing", "impactPercentage": 10 },
        { "queue": "Candidate Support", "impactPercentage": 30 },
        { "queue": "Sponsor Relations", "impactPercentage": 40 }
    ]
    },
    {
    "intervention": "Identity Verification",
    "impactOnQueues": [
        { "queue": "Exam Scheduling", "impactPercentage": 20 },
        { "queue": "Technical Support", "impactPercentage": 15 },
        { "queue": "Payment and Billing", "impactPercentage": 25 },
        { "queue": "Account Access", "impactPercentage": 85 },
        { "queue": "Test Center Operations", "impactPercentage": 30 },
        { "queue": "Exam Results", "impactPercentage": 20 },
        { "queue": "Accommodations Requests", "impactPercentage": 35 },
        { "queue": "OnVUE Remote Testing", "impactPercentage": 40 },
        { "queue": "Candidate Support", "impactPercentage": 50 },
        { "queue": "Sponsor Relations", "impactPercentage": 30 }
    ]
    },
    {
    "intervention": "Center Diagnostics",
    "impactOnQueues": [
        { "queue": "Exam Scheduling", "impactPercentage": 10 },
        { "queue": "Technical Support", "impactPercentage": 70 },
        { "queue": "Payment and Billing", "impactPercentage": 10 },
        { "queue": "Account Access", "impactPercentage": 20 },
        { "queue": "Test Center Operations", "impactPercentage": 85 },
        { "queue": "Exam Results", "impactPercentage": 15 },
        { "queue": "Accommodations Requests", "impactPercentage": 20 },
        { "queue": "OnVUE Remote Testing", "impactPercentage": 60 },
        { "queue": "Candidate Support", "impactPercentage": 30 },
        { "queue": "Sponsor Relations", "impactPercentage": 25 }
    ]
    },
    {
    "intervention": "Score Tracker",
    "impactOnQueues": [
        { "queue": "Exam Scheduling", "impactPercentage": 10 },
        { "queue": "Technical Support", "impactPercentage": 10 },
        { "queue": "Payment and Billing", "impactPercentage": 15 },
        { "queue": "Account Access", "impactPercentage": 10 },
        { "queue": "Test Center Operations", "impactPercentage": 20 },
        { "queue": "Exam Results", "impactPercentage": 85 },
        { "queue": "Accommodations Requests", "impactPercentage": 25 },
        { "queue": "OnVUE Remote Testing", "impactPercentage": 30 },
        { "queue": "Candidate Support", "impactPercentage": 40 },
        { "queue": "Sponsor Relations", "impactPercentage": 50 }
    ]
    },
    {
    "intervention": "Accommodation Matcher",
    "impactOnQueues": [
        { "queue": "Exam Scheduling", "impactPercentage": 30 },
        { "queue": "Technical Support", "impactPercentage": 20 },
        { "queue": "Payment and Billing", "impactPercentage": 10 },
        { "queue": "Account Access", "impactPercentage": 15 },
        { "queue": "Test Center Operations", "impactPercentage": 25 },
        { "queue": "Exam Results", "impactPercentage": 20 },
        { "queue": "Accommodations Requests", "impactPercentage": 90 },
        { "queue": "OnVUE Remote Testing", "impactPercentage": 40 },
        { "queue": "Candidate Support", "impactPercentage": 50 },
        { "queue": "Sponsor Relations", "impactPercentage": 30 }
    ]
    },
    {
    "intervention": "Proctor Assist",
    "impactOnQueues": [
        { "queue": "Exam Scheduling", "impactPercentage": 10 },
        { "queue": "Technical Support", "impactPercentage": 75 },
        { "queue": "Payment and Billing", "impactPercentage": 10 },
        { "queue": "Account Access", "impactPercentage": 20 },
        { "queue": "Test Center Operations", "impactPercentage": 60 },
        { "queue": "Exam Results", "impactPercentage": 20 },
        { "queue": "Accommodations Requests", "impactPercentage": 30 },
        { "queue": "OnVUE Remote Testing", "impactPercentage": 85 },
        { "queue": "Candidate Support", "impactPercentage": 45 },
        { "queue": "Sponsor Relations", "impactPercentage": 25 }
    ]
    },
    {
    "intervention": "Virtual Agent",
    "impactOnQueues": [
        { "queue": "Exam Scheduling", "impactPercentage": 70 },
        { "queue": "Technical Support", "impactPercentage": 60 },
        { "queue": "Payment and Billing", "impactPercentage": 65 },
        { "queue": "Account Access", "impactPercentage": 75 },
        { "queue": "Test Center Operations", "impactPercentage": 50 },
        { "queue": "Exam Results", "impactPercentage": 60 },
        { "queue": "Accommodations Requests", "impactPercentage": 70 },
        { "queue": "OnVUE Remote Testing", "impactPercentage": 65 },
        { "queue": "Candidate Support", "impactPercentage": 85 },
        { "queue": "Sponsor Relations", "impactPercentage": 55 }
    ]
    },
    {
    "intervention": "Sponsor Insights",
    "impactOnQueues": [
        { "queue": "Exam Scheduling", "impactPercentage": 20 },
        { "queue": "Technical Support", "impactPercentage": 15 },
        { "queue": "Payment and Billing", "impactPercentage": 30 },
        { "queue": "Account Access", "impactPercentage": 20 },
        { "queue": "Test Center Operations", "impactPercentage": 40 },
        { "queue": "Exam Results", "impactPercentage": 60 },
        { "queue": "Accommodations Requests", "impactPercentage": 25 },
        { "queue": "OnVUE Remote Testing", "impactPercentage": 30 },
        { "queue": "Candidate Support", "impactPercentage": 35 },
        { "queue": "Sponsor Relations", "impactPercentage": 90 }
    ]
    }
]
}