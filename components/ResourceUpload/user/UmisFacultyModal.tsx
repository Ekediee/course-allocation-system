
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
import { ChevronLeft, ChevronRight, Eye, Info, Plus } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast"
import { useAppContext } from '@/contexts/ContextProvider'
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ComboboxMain, Items } from "@/components/ComboboxMain";
import { Badge } from "@/components/ui/badge";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ROLES } from "@/components/AdminManagement/AdminManagementModal";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useTable } from "@/lib/useTable";
import SearchTable from "@/components/SearchTable";
import SaveFacultyModal from "./SaveFacultyModal";

type UserModalProps = {
  isOpen?: boolean;
  onClose?: () => void;
};

export const GENDER: Items[] = [
    { id: "Male", name: "Male" },
    { id: "Female", name: "Female" },
]

const UmisFacultyModal: React.FC<UserModalProps> = ({isOpen, onClose}) => {
    
    const [selectedLecture, setSelectedLecturer] = useState<any>(null);
    const [isSaveModalOpen, setIsSaveModalOpen] = useState(false)

    const [searchTerm, setSearchTerm] = React.useState('');
    const [sortColumn, setSortColumn] = React.useState('');
    const [sortDirection, setSortDirection] = React.useState('asc');
    const [currentPage, setCurrentPage] = React.useState(1);
    const [itemsPerPage, setItemsPerPage] = React.useState(7);

    const { 
        fetchFaculty,
        setIsViewUMISFacultyOpen
    } = useAppContext();

    const { data: umisResult } = useQuery<{ faculties: any[] }>({
        queryKey: ['umis-faculty'],
        queryFn: fetchFaculty,
    });

    const userData = umisResult?.faculties;
    
    const { paginated: paginatedUsers, totalPages } = useTable({
        data: userData ?? [],
        searchTerm,
        searchKeys: ['instructorname', 'email', 'schoolname', 'departmentname'],
        sortColumn,
        sortDirection: sortDirection as 'asc' | 'desc',
        currentPage,
        itemsPerPage,
    });

    const handleSave = (user: any) => {
        setSelectedLecturer(user);
        setIsSaveModalOpen(true);
        
    };

    const queryClient = useQueryClient();
    
  return (
    <>
        <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="md:max-w-[800px] w-full max-h-[90vh] flex flex-col">
            <DialogHeader className="flex-none">
            <div className="flex items-center justify-center gap-2">
                <Eye className="h-5 w-5 " />
                <DialogTitle className="">List of UMIS Faculty</DialogTitle>
            </div>
            <DialogDescription className="text-center">
                Validate the list of UMIS faculty.
            </DialogDescription>
            </DialogHeader>
            
            <SearchTable setSearchTerm={setSearchTerm} />

            <>
                {paginatedUsers && paginatedUsers.length > 0 ? (
                <>
                    {/* Scrollable Table Wrapper */}
                    <div className="overflow-auto flex-1 border rounded-md">
                    <Table>
                        <TableHeader className="sticky top-0 bg-white shadow-sm z-10">
                        <TableRow>
                            {/* <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => { setSortColumn('id'); setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}}>ID</TableHead> */}
                            <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => { setSortColumn('instructorname'); setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}}>Name</TableHead>
                            <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => { setSortColumn('email'); setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}}>Email</TableHead>
                            <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => { setSortColumn('schoolname'); setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}}>School</TableHead>
                            <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => { setSortColumn('departmentname'); setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}}>Department</TableHead>
                            <TableHead className="text-center">Action</TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {paginatedUsers.map((user:any) => (
                            <TableRow key={user.id}>
                                {/* <TableCell >{user.id}</TableCell> */}
                                <TableCell >{user.instructorname}</TableCell>
                                <TableCell >{user.email}</TableCell>
                                <TableCell >{user.schoolname}</TableCell>
                                <TableCell >{user.departmentname}</TableCell>
                                <TableCell className="text-center">
                                    <Button variant="outline" className="border-blue-700 text-blue-700" size="sm" onClick={() => handleSave(user)}>Save</Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        </TableBody>
                    </Table>
                    </div>
                    
                    {/* Pagination Controls */}
                    <div className="flex justify-end items-center gap-4 mt-4 flex-none">
                        <Button variant="outline" disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)}>
                            <ChevronLeft className="w-4 h-4 mr-1" /> Prev
                        </Button>
                        <span className="text-sm font-medium">Page {currentPage} of {totalPages}</span>
                        <Button variant="outline" disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)}>
                            Next <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                    </div>
                </>
                ) : (
                <div className="flex-1 flex items-center justify-center py-8 text-gray-500">
                    {umisResult ? "No faculty members found." : "Loading..."}
                </div>
                )}
            </>
        </DialogContent>
        </Dialog>
        {isSaveModalOpen && (
            <SaveFacultyModal
                user={selectedLecture}
                isOpen={isSaveModalOpen}
                onClose={() => setIsSaveModalOpen(false)}
                onAddUser={() => queryClient.invalidateQueries({ queryKey: ['users'] })}
            />
        )}
    </>
  )
}

export default UmisFacultyModal
