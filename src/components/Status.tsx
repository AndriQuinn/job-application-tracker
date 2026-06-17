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

export function StatusContent({ status, company, position }: {status: StatusType, company: string, position: string}) {
    return (
        <div className="flex flex-row justify-start items-center p-3 gap-x-4 rounded-md">
            <StatusIndicatorComponent status={status}/>
            <div className="flex flex-col">
                {status === 'applied' && <h3 className="text-md text-semibold"> Applied — {company}</h3>}
                {status === 'interview' && <h3 className="text-md text-semibold"> Interview schedueled — {company}</h3>}
                {status === 'offer' && <h3 className="text-md text-semibold"> Offer received — {company}</h3>}
                {status === 'rejected' && <h3 className="text-md text-semibold"> Rejected — {company}</h3>}
                <p className="text-gray text-xs"> {position} </p>
            </div>
        </div>
    )
}

export function StatusBadge({status} : {status: StatusType}) {
    return (
        <>
            <span className={`text-[10px] text-semibold py-[2px] px-[8px] rounded-full capitalize ${StatusIndicator[status].style}`}> {status} </span>
            {/* {status === 'applied' && <span className="text-[10px] text-semibold bg-cyan py-[2px] px-[4px] rounded-full"> Applied </span>}
            {status === 'interview' && <span className="text-[10px] text-semibold bg-yellow-stat py-[2px] px-[4px] rounded-full"> Interview </span>}
            {status === 'offer' && <span className="text-[10px] text-semibold bg-cyan py-[2px] px-[4px] rounded-full"> Offer </span>}
            {status === 'rejected' && <span className="text-[10px] text-semibold bg-cyan py-[2px] px-[4px] rounded-full"> Rejected </span>} */}
        </>
    )
}