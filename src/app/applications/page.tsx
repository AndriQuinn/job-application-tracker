import "@/app/globals.css";
import AppSideBar from "@/components/layout/AppSideBar";
import { auth } from "@/lib/auth";

// import { robotoCondensed } from "@/fonts/Fonts";
// import LinkButton from "@/components/buttons/LinkButton";
// import { Plus } from "lucide-react";
// import { StatusBadge, StatusIndicatorComponent } from "@/components/Status";
// import { ApplicationInfo, StatusType } from "@/types";
// import { Calendar } from "lucide-react";
// import IconComponent from "@/components/IconComponent.";
// import { getAllApplicationsAction } from "@/lib/actions";
// // import { useSession } from 'next-auth/react'

import ApplicationSection from "./ApplicationSection";
import { getAllApplicationsByStatus } from "@/lib/dal";

export default async function ApplicationsPage() {

    // const { data: session, status } =  useSession()
    
    const session = await auth()
    const { applied, interview, offer, rejected, stats } = await getAllApplicationsByStatus(session?.user.providerAccountId)

    return (
        <div className="grid grid-cols-6 bg-surface min-h-screen">
            <AppSideBar  name={session!.user?.name} email={session!.user?.email} avatar_url={session!.user?.avatar_url}/>
            <ApplicationSection user={{ applied, interview, offer, rejected, stats }}/>
        </div>
    )
}

// function ApplicationSection({userId} : {userId : string}) {

//     const { applied, interview, offer, rejected, stats } = await getAllApplicationsAction(userId)
    
//     return  (
//         <main className="flex flex-col col-span-5 px-8 py-12 gap-y-8 h-screen overflow-y-auto">
//             <header className="flex flex-row justify-between items-center">
//                 <div className="flex flex-col gap-y-1">
//                     <h1 className={`text-black text-3xl font-semibold  ${robotoCondensed}`}> Applications</h1> 
//                     <h2 className="text-gray text-md"> {`${stats.total} total · ${stats.interview} interviews · ${stats.offer} offer`} </h2>
//                 </div>
//                 <LinkButton icon={Plus}label="Add application" className="px-4 py-2 text-white font-semibold rounded-lg bg-gradient-blue"/>
//             </header>
//             <div className="grid grid-cols-4 gap-x-5">
//                 <ApplicationPanel status={'applied'} applicationList={applied}/>
//                 <ApplicationPanel status={'interview'} applicationList={interview}/>
//                 <ApplicationPanel status={'offer'} applicationList={offer}/>
//                 <ApplicationPanel status={'rejected'} applicationList={rejected}/>
//             </div>
//         </main>
//     )
// }

// function ApplicationPanel({ status, applicationList} : {status: StatusType, applicationList: ApplicationInfo[]}) {
//     return (
//         <div className="flex flex-col justify-start items-center p-3 bg-surface2 rounded-xl gap-y-4">
//             <div className="flex flex-row justfy-self-start items-center gap-x-2 w-full">
//                 <StatusIndicatorComponent status={status}/>
//                 <h3 className="text-xs font-semibold uppercase text-left"> {status} </h3>
//                 <span className="bg-surface-border text-[12px] px-[10px] py-[1px] rounded-xl text-gray"> {applicationList.length}</span>
//             </div>
//             {(applicationList ?? []).map((application, index) => (
//                 <ApplicationBox application={application} key={index}/>
//             ))}
//         </div>
//     )
// }

// function ApplicationBox({application} : {application: ApplicationInfo}) {

//     const dateAdded = new Date(application.date_added).toString().split(' ')

//     return (
//         <div className="flex flex-col bg-white p-3 rounded-xl border border-surface-border gap-y-2 w-full">
//                 <div className="flex flex-col">
//                     <h3 className="text-[14px] font-semibold"> {application.company}</h3>
//                     <p className="text-[14px] text-gray"> {application.position}</p>
//                 </div>
//             <div className="flex flex-row justify-between items-center">
//                 <span className="flex flex-row gap-x-1  items-center text-gray text-[12px] ">
//                     <IconComponent icon={Calendar} alt="calendar-icon" size={12}/>
//                     <p> {`${dateAdded[1]} ${dateAdded[2]}`} </p>
//                 </span>
//                 <StatusBadge status={application.status}/>
//             </div>
//         </div>
//     )
// }