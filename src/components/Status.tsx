import "@/app/globals.css";
import { StatusType } from "@/types";

const StatusIndicator = {
    applied: {
        style: "bg-blue-badge-bg text-blue-badge",
        component: <span className="w-2 h-2 rounded-full bg-cyan"></span>
    },
    interview: {
        style: "bg-yellow-badge-bg text-yellow-badge",
        component: <span className="w-2 h-2 rounded-full bg-yellow-stat"></span>
    },
    offer: {
        style: "bg-green-badge-bg text-green-badge",
        component: <span className="w-2 h-2 rounded-full bg-green-stat"></span>
    },
    rejected: {
        style: "bg-red-badge-bg text-red-badge",
        component: <span className="w-2 h-2 rounded-full bg-red-stat"></span>
    }
}

export function StatusIndicatorComponent({ status }: {status: StatusType}) {
    return (
        StatusIndicator[status].component
    )
}

export function StatusBadge({status, active = true, className = "text-[10px] font-semibold py-[2px] px-[8px] rounded-full capitalize"} : {status: StatusType, active?: boolean, className?: string}) {
    return (
        <span className={`${className} ${active ? StatusIndicator[status].style : "bg-surface border border-surface-border"}`}> {status} </span>
    )
}
