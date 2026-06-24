
'use client'

import "@/app/globals.css";
import { robotoCondensed } from "@/fonts/Fonts";
import LinkButton from "@/components/buttons/LinkButton";
import { Plus } from "lucide-react";
import { StatusBadge, StatusIndicatorComponent } from "@/components/Status";
import { ApplicationInfo, StatusType } from "@/types";
import { Calendar, Trash2 } from "lucide-react";
import IconComponent from "@/components/IconComponent.";
import { ApplictionSectionProps } from "./ApplicationProps";
import ButtonIcon from "@/components/buttons/ButtonIcon";
import { deleteApplicationAction } from "@/lib/actions";
import AppSideBar from "@/components/layout/AppSideBar";
import { ProfileBarProps } from "@/types";
import Modal from "@/components/Modal";
import { useModal } from "@/context/ModalContext";
import { useState } from "react";

type ModalContentProps = {
    onClose: () => void
    onConfirm: () => void
    applicationName: string
}

type ModalSetupProps = {
    setDeleteApplication: React.Dispatch<React.SetStateAction<string>>
    setApplicationName: React.Dispatch<React.SetStateAction<string>>
}

export default function ApplicationPage({profile, applications} : {profile: ProfileBarProps, applications : ApplictionSectionProps}) {

    const { open, setOpen } = useModal()
    const [deleteApplication, setDeleteApplication] = useState<string>('')
    const [applicationName, setApplicationName] = useState<string>('')

    async function handleDelete() { 
        await deleteApplicationAction(deleteApplication) 
        setOpen(!open)
    }

    return (
        <>
            <Modal>
                <PopUpDeleteModal
                    onClose={() => setOpen(!open)}
                    onConfirm={() => handleDelete()}
                    applicationName={applicationName}
                />
            </Modal>
            <div className="grid grid-cols-6 bg-surface min-h-screen">
                <AppSideBar  profile={profile}/>
                <ApplicationSection 
                    modalSetup={{
                        setDeleteApplication: setDeleteApplication,
                        setApplicationName: setApplicationName
                    }}
                    applications={applications}/>
            </div>   
        </>
    )
}

function ApplicationSection({ modalSetup, applications } : {modalSetup: ModalSetupProps, applications : ApplictionSectionProps}) {
    
    return  (
        <main className="flex flex-col col-span-5 px-8 py-12 gap-y-8 h-screen overflow-y-auto">
            <header className="flex flex-row justify-between items-center">
                <div className="flex flex-col gap-y-1">
                    <h1 className={`text-black text-3xl font-semibold  ${robotoCondensed}`}> Applications</h1> 
                    <h2 className="text-gray text-md"> {`${applications.stats.total} total · ${applications.stats.interview} interviews · ${applications.stats.offer} offer`} </h2>
                </div>
                <LinkButton icon={Plus}label="Add application" className="px-4 py-2 text-white font-semibold rounded-lg bg-gradient-blue"/>
            </header>
            <div className="grid grid-cols-4 gap-x-5">
                <ApplicationPanel status={'applied'} applicationList={applications.applied} modalSetup={modalSetup}/>
                <ApplicationPanel status={'interview'} applicationList={applications.interview} modalSetup={modalSetup}/>
                <ApplicationPanel status={'offer'} applicationList={applications.offer} modalSetup={modalSetup}/>
                <ApplicationPanel status={'rejected'} applicationList={applications.rejected} modalSetup={modalSetup}/>
            </div>
        </main>
    )
}

function ApplicationPanel({modalSetup, status, applicationList} : {modalSetup: ModalSetupProps, status: StatusType, applicationList: ApplicationInfo[]}) {
    return (
        <div className="flex flex-col justify-start items-center p-3 bg-surface2 rounded-xl gap-y-4 h-fit">
            <div className="flex flex-row justfy-self-start items-center gap-x-2 w-full">
                <StatusIndicatorComponent status={status}/>
                <h3 className="text-xs font-semibold uppercase text-left"> {status} </h3>
                <span className="bg-surface-border text-[12px] px-[10px] py-[1px] rounded-xl text-gray"> {applicationList.length}</span>
            </div>
            {(applicationList ?? []).map((application, index) => (
                <ApplicationBox application={application} key={index} modalSetup={modalSetup}/>
            ))}
        </div>
    )
}

function ApplicationBox({modalSetup, application} : {modalSetup: ModalSetupProps, application: ApplicationInfo}) {

    const {open, setOpen} = useModal()
    const dateAdded = new Date(application.date_added).toString().split(' ')
    
    function  handleDeleteApplication() {
        modalSetup.setApplicationName(`${application.company} - ${application.position}`)
        modalSetup.setDeleteApplication(application.application_id)
        setOpen(!open)
    }

    return (
        <div className="flex flex-col bg-white p-3 rounded-xl border border-surface-border gap-y-4 w-full group transition hover:-translate-y-1">
            <div className="flex flex-row justify-between">
                <div className="flex flex-col">
                    <h3 className="text-[14px] font-semibold"> {application.company}</h3>
                    <p className="text-[14px] text-gray"> {application.position}</p>
                </div>
                <ButtonIcon 
                    onClick={handleDeleteApplication} 
                    size={14} icon={Trash2} 
                    className="opacity-0 bg-surface2 border border-transparent text-gray h-fit p-[5px] group-hover:opacity-100 hover:bg-delete-bg hover:border-delete-border hover:text-delete-main"
                />
            </div>
            <div className="flex flex-row justify-between items-center">
                <span className="flex flex-row gap-x-1  items-center text-gray text-[12px] ">
                    <IconComponent icon={Calendar} alt="calendar-icon" size={12}/>
                    <p> {`${dateAdded[1]} ${dateAdded[2]}`} </p>
                </span>
                <StatusBadge status={application.status}/>
            </div>
        </div>
    )
}

function PopUpDeleteModal({onClose, onConfirm, applicationName} : ModalContentProps) {
    return (
        <div className="flex flex-col bg-white h-auto w-[25vw] p-6 gap-y-4 rounded-xl bg-white border border-surface-border"> 
            <div className="p-2 bg-delete-bg border border-delete-border text-delete-main rounded-md w-fit">
                <IconComponent icon={Trash2} className="" size={20} rounded-xl/>
            </div>
            <h2 className={`font-bold ${robotoCondensed}`}> Remove application? </h2>
            <p className="leading-relaxed text-xs"> This will permanently delete <span className="font-bold"> {applicationName} </span>. This action cannot be undone. </p>
            <div className="flex flex-row justify-end gap-x-4">
                <ButtonIcon onClick={onClose} label="Cancel" className="px-4 py-2 font-semibold border text-gray border-surface-border"/>
                <ButtonIcon onClick={onConfirm} label="Yes, delete it" className="px-4 py-2 text-white bg-delete-main font-semibold"/>
            </div>
        </div>
    )
}