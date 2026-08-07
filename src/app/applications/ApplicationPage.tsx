
'use client'

import "@/app/globals.css";
import { robotoCondensed } from "@/fonts/Fonts";
import LinkButton from "@/components/buttons/LinkButton";
import { Plus } from "lucide-react";
import { StatusBadge, StatusIndicatorComponent } from "@/components/Status";
import { ApplicationBoxInfo, StatusType, UserStat } from "@/types";
import { Calendar, Trash2 } from "lucide-react";
import IconComponent from "@/components/IconComponent.";
import ButtonIcon from "@/components/buttons/ButtonIcon";
import { deleteApplicationAction } from "@/lib/actions";
import AppSideBar from "@/components/layout/AppSideBar";
import Modal from "@/components/Modal";
import { useModal } from "@/context/ModalContext";
import { formatDateDisplay } from "@/lib/utils/formatDate";
import { PopUpDeleteModal } from "@/components/PopUpDeleteModal";

export type ApplictionSectionProps = {
    applied: ApplicationBoxInfo[] 
    interview: ApplicationBoxInfo[]  
    offer: ApplicationBoxInfo[]  
    rejected: ApplicationBoxInfo[]  
    stats: UserStat, 
}

export default function ApplicationPage({applications} : {applications : ApplictionSectionProps}) {

    return (
        <>
            <Modal/>
            <div className="grid grid-cols-6 bg-surface min-h-screen">
                <AppSideBar/>
                <ApplicationSection applications={applications}/>
            </div>   
        </>
    )
}

function ApplicationSection({ applications } : { applications : ApplictionSectionProps}) {
    
    return  (
        <main className="flex flex-col col-span-5 px-8 py-12 gap-y-8 h-screen overflow-y-auto">

            <header className="flex flex-row justify-between items-center">
                <div className="flex flex-col gap-y-1">
                    <h1 className={`text-black text-2xl font-semibold  ${robotoCondensed}`}> Applications</h1> 
                    <h2 className="text-gray text-sm"> {`${applications.stats.total} total · ${applications.stats.interview} interviews · ${applications.stats.offer} offer`} </h2>
                </div>
                <LinkButton href={"/add-application"} icon={Plus} label="Add application" className="px-4 py-2 text-white font-semibold rounded-lg bg-gradient-blue"/>
            </header>

            <div className="grid grid-cols-4 gap-x-5">
                <ApplicationPanel status={'applied'} applicationList={applications.applied}/>
                <ApplicationPanel status={'interview'} applicationList={applications.interview}/>
                <ApplicationPanel status={'offer'} applicationList={applications.offer}/>
                <ApplicationPanel status={'rejected'} applicationList={applications.rejected}/>
            </div>

        </main>
    )
}

// ========== Page Sections ==========

function ApplicationPanel({status, applicationList} : {status: StatusType, applicationList: ApplicationBoxInfo[]}) {
    return (
        <div className="flex flex-col justify-start items-center p-3 bg-surface2 rounded-xl gap-y-4 h-fit">
            <div className="flex flex-row justfy-self-start items-center gap-x-2 w-full">
                <StatusIndicatorComponent status={status}/>
                <h3 className="text-xs font-semibold uppercase text-left"> {status} </h3>
                <span className="bg-surface-border text-[12px] px-[10px] py-[1px] rounded-xl text-gray"> {applicationList.length}</span>
            </div>

            {(applicationList ?? []).map((application, index) => (
                <ApplicationBox application={application} key={index} />
            ))}
        </div>
    )
}

// ========== Page Components ==========

function ApplicationBox({application} : {application: ApplicationBoxInfo}) {

    const { setOpen, setContent } = useModal()

    async function deleteApplication() { 
        await deleteApplicationAction(application.application_id) 
        setOpen(false)
    }
    
    function  handleDeleteApplication() {
        setContent(<PopUpDeleteModal onClose={() => setOpen(false)} onConfirm={deleteApplication} applicationName={`${application.company} - ${application.position}`}/>)
        setOpen(true)
    }

    return (
        <a href={`/applications/${application.application_id}`} className="flex flex-col bg-white p-3 rounded-xl border border-surface-border gap-y-4 w-full group transition hover:-translate-y-1">

            <div className="flex flex-row justify-between">
                <div className="flex flex-col">
                    <h3 className="text-[14px] font-semibold"> {application.company}</h3>
                    <p className="text-[14px] text-gray"> {application.position}</p>
                </div>
                <ButtonIcon 
                    onClick={(e) => {
                        e.stopPropagation()        // ← stops click from reaching <a> 
                        e.preventDefault()         // ← prevents any default behavior
                        handleDeleteApplication() 
                    }}
                    size={14} 
                    icon={Trash2} 
                    className="opacity-0 bg-surface2 border border-transparent text-gray h-fit p-[5px] group-hover:opacity-100 hover:bg-delete-bg hover:border-delete-border hover:text-delete-main"
                />
            </div>

            <div className="flex flex-row justify-between items-center">
                <span className="flex flex-row gap-x-1  items-center text-gray text-[12px] ">
                    <IconComponent icon={Calendar} alt="calendar-icon" size={12}/>
                    <p> {formatDateDisplay(application.date_added)}</p>
                </span>
                <StatusBadge status={application.status as StatusType}/>
            </div>

        </a>
    )
}
