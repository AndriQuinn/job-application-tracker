import "@/app/globals.css";
import { StatusType } from "@/types";


const StatusIndicator = {
    applied: <span className="w-2 h-2 rounded-full bg-cyan"></span>,
    interview: <span className="w-2 h-2 rounded-full bg-yellow-stat"></span>,
    offer: <span className="w-2 h-2 rounded-full bg-green-stat"></span>,
    rejected: <span className="w-2 h-2 rounded-full bg-red-stat"></span>
}

export function StatusIndicatorComponent({ status }: {status: StatusType}) {
    return (
        StatusIndicator[status]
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
            {status === 'applied' && <span className="text-xs text-semibold bg-cyan p-[1px] rounded-pill"> Applied </span>}
            {status === 'interview' && <span className="text-xs text-semibold bg-yellow p-[1px] rounded-pill"> Interview </span>}
            {status === 'offer' && <span className="text-xs text-semibold bg-cyan p-[1px] rounded-pill"> Offer </span>}
            {status === 'rejected' && <span className="text-xs text-semibold bg-cyan p-[1px] rounded-pill"> Rejected </span>}
        </>
    )
}