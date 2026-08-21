
'use client'

import "@/app/globals.css";
import { robotoCondensed } from "@/fonts/Fonts";
import { Plus } from "lucide-react";
import { StatusBadge, StatusIndicatorComponent } from "@/components/Status";
import { ApplicationBoxInfo, StatusType, ApplicationsByStatus } from "@/types";
import { Calendar, Trash2 } from "lucide-react";
import IconComponent from "@/components/IconComponent.";
import { ButtonIcon } from "@/components/buttons/ButtonIcon";
import { deleteApplication } from "@/lib/actions";
import AppSideBar from "@/components/layout/AppSideBar";
import Modal from "@/components/Modal";
import { useModal } from "@/context/ModalContext";
import { formatDateDisplay } from "@/lib/utils/formatDate";
import { PopUpDeleteModal } from "@/components/PopUpDeleteModal";
import {toast} from "sonner"
import MobileNavbar from "@/components/layout/MobileNavbar";

export default function ApplicationPage({applications} : {applications : ApplicationsByStatus}) {

    return (
        <>
            <Modal/>
            <div className="grid grid-cols-1 bg-slate-50 min-h-screen lg:grid-cols-6">
                <MobileNavbar/>
                <AppSideBar/>
                <ApplicationSection applications={applications}/>
            </div>   
        </>
    )
}

function ApplicationSection({ applications } : { applications : ApplicationsByStatus}) {

    const total = applications.applied.length + applications.interview.length + applications.offer.length + applications.rejected.length;
    
    return  (
        <main className="flex flex-col px-3 py-12 gap-y-8 h-screen overflow-y-auto min-[400px]:px-10 min-[600px]:px-32 md:px-8 lg:col-span-5">

            <header className="flex flex-row justify-between items-center">
                <div className="flex flex-col gap-y-1">
                    <h1 className={`text-black text-2xl font-semibold  ${robotoCondensed}`}> Applications</h1> 
                    <h2 className="text-gray text-sm"> {`${total} total · ${applications.interview.length} interviews · ${applications.offer.length} offer`} </h2>
                </div>
                <ButtonIcon 
                    buttonOptions={{
                        href: "/add-application", 
                        className: "hidden px-4 py-2 text-white font-semibold rounded-lg bg-gradient-blue lg:block",
                        arialLabel: "add application"
                    }} 
                    iconOptions={{icon: Plus, size: 20}} 
                    labelOptions={{label: "Add application"}}
                />
            </header>

            <div className="grid grid-cols-1 md:gap-5 md:grid-cols-2 lg:grid-cols-4">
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
        <div className="flex flex-col justify-start items-center p-3 bg-slate-100 rounded-xl gap-y-4 h-fit">
            <div className="flex flex-row justfy-self-start items-center gap-x-2 w-full">
                <StatusIndicatorComponent status={status}/>
                <h3 className="text-xs font-semibold uppercase text-left"> {status} </h3>
                <span className="bg-slate-200 text-[12px] px-[10px] py-[1px] rounded-xl text-gray"> {applicationList.length}</span>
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

    async function deleteApplicationTrigger() { 
        const result = await deleteApplication(application.application_id) 
        if (!result.success) toast.error("Sorry something went wrong!")
        toast.success("Application deleted!")
        setOpen(false)
    }
    
    function  handleDeleteApplication() {
        setContent(<PopUpDeleteModal onClose={() => setOpen(false)} onConfirm={deleteApplicationTrigger} applicationName={`${application.company} - ${application.position}`}/>)
        setOpen(true)
    }

    return (
        <a href={`/applications/${application.application_id}`} className="flex flex-col bg-white p-3 rounded-xl border border-slate-200 gap-y-4 w-full group transition hover:-translate-y-1">

            <div className="flex flex-row justify-between">
                <div className="flex flex-col">
                    <h3 className="text-[14px] font-semibold"> {application.company}</h3>
                    <p className="text-[14px] text-gray"> {application.position}</p>
                </div>
                <ButtonIcon 
                    buttonOptions={{
                        onClick: (e) => {
                            e.stopPropagation()        // ← stops click from reaching <a> 
                            e.preventDefault()         // ← prevents any default behavior
                            handleDeleteApplication() 
                        },
                        className: "opacity-0 bg-slate-100 border border-transparent text-gray rounded-lg cursor-pointer h-fit p-[5px] group-hover:opacity-100 hover:bg-red-50 hover:border-delete-border hover:text-red-600",
                        arialLabel: "delete application"
                    }}
                    iconOptions={{
                        size: 14,
                        icon: Trash2
                    }}                    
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
