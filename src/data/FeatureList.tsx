import { LucideIcon } from "lucide-react"

type Feature = {
    icon: LucideIcon | string
    alt?: string
    title: string
    description: string
}

export const FEATURELIST: Feature[] = [
    {
        icon: "/clipboard.svg",
        title: "Kanban board",
        description:
        "Four stages — Applied, Interview, Offer, Rejected. Drag cards between columns as your applications progress.",
    },
    {
        icon: "/star.svg",
        title: "AI cover letters",
        description:
          "Paste the job description, add a few bullet points about yourself, and get a tailored cover letter in seconds.",
    },
    {
        icon: "/bell.svg",
        title: "Follow-up reminders",
        description:
          "Set a follow-up date on any application. Get an email reminder the morning it's due — never miss a follow-up again.",
    },
    {
        icon: "/bar-graph.svg",
        title: "Application dashboard",
        description:
          "See your pipeline at a glance — total applications, response rate, interviews booked, and recent activity.",
    },
    {
        icon: "/padlock.svg",
        title: "Secure by default",
        description:
          "Built with security in mind. Your data is securely isolated, with row-level security enforcing access controls to help ensure users only access the information they're authorized to see.",
    },
    {
        icon: "/notes.svg",
        title: "Notes per application",
        description:
          "Add interview notes, salary details, and contact info to every job card. Everything in one place.",
    },
  
];
