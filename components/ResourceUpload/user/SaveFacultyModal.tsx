
"use client"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import { Button } from "@/components/ui/button"
import { Info, Plus } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast"
import { useAppContext } from '@/contexts/ContextProvider'
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ComboboxMain, Items } from "@/components/ComboboxMain";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { ROLES } from "@/components/AdminManagement/AdminManagementModal";

type UserModalProps = {
  onAddUser?: () => void;
  user?: any;
  isOpen?: boolean;
  onClose?: () => void;
};

export const GENDER: Items[] = [
    { id: "Male", name: "Male" },
    { id: "Female", name: "Female" },
]

const SaveFacultyModal: React.FC<UserModalProps> = ({onAddUser, user, isOpen, onClose}) => {
    const [name, setName] = useState('');
    const [gender, setGender] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('');
    const [rank, setRank] = useState('');
    const [staffid, setStaffId] = useState('');
    const [phone, setPhone] = useState('');
    const [qualification, setQualification] = useState('');
    const [areaOfSpecialization, setAreaOfSpecialization] = useState('');
    const [otherResponsibilities, setOtherResponsibilities] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('');

    const { 
        fetchDepartmentName,
    } = useAppContext();

    const { toast } = useToast()

    useEffect(() => {
        if (user) {
            setName(user.instructorname || '');
            setEmail(user.email || '');
            setStaffId(user.id || '');
        }
    }, [user]);
    
    const handleCreateUser = async () => {
        if(!name || !gender || !role || !rank || !qualification || !selectedDepartment) {
            toast({
            variant: "destructive",
            title: user ? "User Update Failed" : "User Creation Failed",
            description: "Please fill in all required fields"
            })
            return;
        }

        const user_data = {
            name,
            gender,
            email,
            role,
            rank,
            staff_id: staffid,
            phone,
            qualification,
            specialization: areaOfSpecialization,
            other_responsibilities: otherResponsibilities,
            department_id: selectedDepartment
        };

        const url = '/api/manage-uploads/user';
        const method = 'POST';

        try {
            const res = await fetch(url, {
                method,
                headers: {
                'Content-Type': 'application/json',
                },
                body: JSON.stringify(user_data),
            });

            if (!res.ok) {
                const data = await res.json();
                toast({
                    variant: "destructive",
                    title: "Something is wrong",
                    description: data.error || "An unknown error occurred."
                });
                return;
            }

            const data = await res.json();
            if (onAddUser) onAddUser();
            toast({
                variant: "success",
                title: "User Creation Success",
                description: data.msg,
            });

            // Clear form
            setName('');
            setGender('');
            setEmail('');
            setRole('');
            setRank('');
            setStaffId('');
            setPhone('');
            setQualification('');
            setAreaOfSpecialization('');
            setOtherResponsibilities('');
            setSelectedDepartment('');
            if (onClose) onClose();

        } catch (err) {
        toast({
            variant: "destructive",
            title: "User Creation Failed",
            description: (err as Error).message,
            });
        }
    }

    const { data: departments = [], isLoading: loadingDepartments } = useQuery<Items[]>({
        queryKey: ["departments"],
        queryFn: fetchDepartmentName,
    });
    
  return (
    <>
        <Dialog open={isOpen} onOpenChange={onClose}>
            
            <DialogContent className="md:max-w-[800px] w-full">
                <DialogHeader>
                <div className="flex items-center justify-center gap-2">
                    <Plus className="h-5 w-5 " />
                    <DialogTitle className="">Add a User</DialogTitle>
                </div>
                <DialogDescription className="text-center">
                    Fill in the form below to add a new user.
                </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col gap-2 mt-4">
                    <div className="flex gap-2">
                        <div className="w-full">
                            <Label htmlFor="department">Select Department</Label>
                            {!loadingDepartments && <ComboboxMain data={departments} onSelect={setSelectedDepartment} initialValue={selectedDepartment} />}
                        </div>
                        <div className="w-full">
                            <Label htmlFor="name">Name</Label>
                            <Input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} />
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <div className="w-full">
                            <Label htmlFor="gender">Gender</Label>
                            <ComboboxMain data={GENDER} onSelect={setGender} initialValue={gender} />
                        </div>
                        <div className="w-full">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <div className="w-full">
                            <Label htmlFor="role">Role</Label>
                            <ComboboxMain data={ROLES} onSelect={setRole} initialValue={role} />
                        </div>
                        <div className="w-full">
                            <Label htmlFor="rank">Rank</Label>
                            <Input id="rank" type="text" value={rank} onChange={(e) => setRank(e.target.value)} />
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <div className="w-full">
                            <Label htmlFor="phone">Phone</Label>
                            <Input id="phone" type="text" value={phone} onChange={(e) => setPhone(e.target.value)} />
                        </div>
                        <div className="w-full">
                            <Label htmlFor="qualification">Qualification</Label>
                            <Input id="qualification" type="text" value={qualification} onChange={(e) => setQualification(e.target.value)} />
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <div className="w-full">
                            <Label htmlFor="area_of_specialization">Staff ID</Label>
                            <Input id="area_of_specialization" type="text" value={staffid} onChange={(e) => setStaffId(e.target.value)} />
                        </div>
                        <div className="w-full">
                            <Label htmlFor="area_of_specialization">Area of Specialization</Label>
                            <Input id="area_of_specialization" type="text" value={areaOfSpecialization} onChange={(e) => setAreaOfSpecialization(e.target.value)} />
                        </div>
                    </div>
                    <div className="w-full">
                        <Label htmlFor="other_responsibilities">Other Responsibilities (Optional)</Label>
                        <Input id="other_responsibilities" type="text" value={otherResponsibilities} onChange={(e) => setOtherResponsibilities(e.target.value)} />
                    </div>
                    <div className='flex gap-2 justify-between mt-4'>
                        <DialogClose
                        className="w-full"
                        asChild>
                        <Button variant="outline" className="w-full">Cancel</Button>
                        </DialogClose>
                        <DialogClose
                        className="w-full"
                        asChild>
                        <Button className="w-full bg-blue-700 hover:bg-blue-400" onClick={handleCreateUser}>Create User</Button>
                        </DialogClose>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    </>
  )
}

export default SaveFacultyModal
