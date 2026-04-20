"use client"

import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react'
import Cookies from 'js-cookie';
import { apiFetch } from '@/lib/api-client';


const AppContext = createContext<any>(undefined);

export type roleT = {
    email: String,
    role: String,
}

type CourseSelect = {
    courseId: number;
    courseCode: string;
    courseTitle: string;
    semesterId: number;
    programId: number;
    programeName: string;
    levelId: number;
};

type Course = {
    id: string;
    code: string;
    title: string;
    unit: number;
    isAllocated: boolean;
    allocatedTo?: string;
};

type AllocatedCourse = {
    code: string;
    title: string;
    unit: number;
    isAllocated: boolean;
    allocatedTo?: string;
};
  
type Level = {
    id: string;
    name: string;
    courses: Course[];
};
  
type Program = {
    id: string;
    name: string;
    levels: Level[];
};
  
type Semester = {
    id: string;
    name: string;
    programs: Program[];
};

type AllocationStat = {
  semesterName: string;
  programName: string;
  unallocatedCourses: number;
  allocatedCourses: number;
  allocationRate: number; // as a percentage
  status: string;
};

type OverallAllocationStat = {
  totalPrograms: number;
  unallocatedCourses: number;
  allocatedCourses: number;
  allocationRate: number; // as a percentage
};

export type Academic_Session = {
  id: number;
  name: string;
  is_active: boolean;
};

export type Bulletin = {
  id: number;
  name: string;
  start_year: number;
  end_year: number;
};

export type SemesterType = {
  id: number;
  name: string;
};

export type SchoolType = {
  id: number;
  name: string;
  acronym: string;
};

export type SchoolTypes = {
  id: number;
  name: string;
};

export type DepartmentType = {
  id: number;
  name: string;
  acronym: string;
};

export type CourseTypeType = {
  id: number;
  name: string;
};

export type LevelType = {
  id: number;
  name: string;
};

type VetDepartment = {
  department_id: number;
  semester_id: number;
};


export const AppWrapper = ({ children } : { children : ReactNode}) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [allocatedCourses, setAllocatedCourses] = useState(0);
    const [departmentalLecturers, setDepartmentalLecturers] = useState(43);
    const [totalCourses, setTotalCourses] = useState(56);
    const [pageHeader, setPageHeader] = useState<string>("Manage Course Allocation");
    const [pageHeaderPeriod, setPageHeaderPeriod] = useState<string>("");
    const [prevPath, setPrevPath] = useState<string>("/course-allocation");
    const [selectedCourse, setSelectedCourse] = useState<CourseSelect | null>(null);
    const [allocateCourse, setAllocateCourse] = useState<AllocatedCourse | null>(null);
    const [groups, setGroups] = useState([
      {
        id: 0,
        name: "Group A",
        lecturer: "",
        classSize: "",
        classOption: "",
      },
    ]);
    const [selectedBulletin, setSelectedBulletin] = useState<string>('');
    const [semesters, setSemesters] = useState<string[]>([]);
    const [programs, setPrograms] = useState<string[]>([]);
    const [selectedProgram, setSelectedProgram] = useState<string | null>(null);
    const [selectedSemester, setSelectedSemester] = useState<string | null>(null);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [token, setToken] = useState<string | null>(null);
    const [role, setRole] = useState<string | null>(null);
    const [name, setName] = useState<string | null>(null);
    const [email, setEmail] = useState<string | null>(null);
    const [utoken, setUToken] = useState<string | null>(null);
    const [uid, setUId] = useState<string | null>(null);
    const [department, setDepartment] = useState<string | null>(null);
    const [logoutMenuOpen, setLogoutMenuOpen] = useState(false);
    const [sessionData, setSessionData] = useState<Academic_Session | null>(null);
    const [semesterData, setSemesterData] = useState<SemesterType | null>(null);
    const [schoolData, setSchoolData] = useState<SchoolType | null>(null);
    const [bulletinData, setBulletinData] = useState<Bulletin | null>(null);
    const [levelData, setLevelData] = useState<LevelType | null>(null);
    const [vetDepIDs, setVetDepIDs] = useState<VetDepartment | null>(null);
    const [viewDepIDs, setViewDepIDs] = useState<VetDepartment | null>(null);

    const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
    const [isInMaintenace, setIsInMaintenace] = React.useState(false);
    const [isAllocationClosed, setIsAllocationClosed] = React.useState(false);
    const [isFirstSemesterActive, setIsFirstSemesterActive] = React.useState(false);
    const [isSecondSemesterActive, setIsSecondSemesterActive] = React.useState(false);
    const [isSummerSemesterActive, setIsSummerSemesterActive] = React.useState(false);

    useEffect(() => {
      const roleFromCookie = Cookies.get('role')?.toLowerCase();
      const nameFromCookie = Cookies.get('name');
      const dept = Cookies.get('department') || 'Department';
      const mail = Cookies.get('email');
      const utoken = Cookies.get('utoken');
      const uid = Cookies.get('uid');
    
      if (roleFromCookie) setRole(roleFromCookie);
      if (nameFromCookie) setName(nameFromCookie);
      if (dept) setDepartment(dept);
      if (mail) setEmail(mail);
      if (utoken) setUToken(utoken);
      if (uid) setUId(uid);
    }, []);

    useEffect(() => {
      // This function fetches the latest status from the backend
      const checkMaintenanceStatus = async () => {
        try {
          const response = await fetch('/api/maintenance-status');
          if (response.ok) {
            const data = await response.json();
            // Update the global state. This will cause all components to re-render if the value changes.
            setIsInMaintenace(data.isMaintenanceMode);
          }
        } catch (error) {
          console.error("Failed to fetch maintenance status:", error);
        }
      };

      checkMaintenanceStatus(); // Check immediately on app load
      const intervalId = setInterval(checkMaintenanceStatus, 30000); // Check again every 30 seconds

      // Cleanup function to stop the interval when the app is closed
      return () => clearInterval(intervalId);
    }, []); // The empty array [] means this runs only once.

    useEffect(() => {
      // This function fetches the latest status from the backend
      const checkAllocationCloseStatus = async () => {
        try {
          const response = await fetch('/api/close-allocation-status');
          if (response.ok) {
            const data = await response.json();
            
            setIsAllocationClosed(data.isAllocationClosed);
          }
        } catch (error) {
          console.error("Failed to fetch maintenance status:", error);
        }
      };

      checkAllocationCloseStatus(); // Check immediately on app load
      const intervalId = setInterval(checkAllocationCloseStatus, 30000); // Check again every 30 seconds

      return () => clearInterval(intervalId);
    }, []);

    useEffect(() => {
      // This function fetches the latest status from the backend
      const checkFirstSemesterStatus = async () => {
        try {
          const response = await fetch('/api/semester-status/first-semester');
          if (response.ok) {
            const data = await response.json();
            
            setIsFirstSemesterActive(data.isFirstSemesterActive);
          }
        } catch (error) {
          console.error("Failed to fetch first semester status:", error);
        }
      };

      checkFirstSemesterStatus(); // Check immediately on app load
      const intervalId = setInterval(checkFirstSemesterStatus, 30000); // Check again every 30 seconds

      return () => clearInterval(intervalId);
    }, []);

    useEffect(() => {
      // This function fetches the latest status from the backend
      const checkSecondSemesterStatus = async () => {
        try {
          const response = await fetch('/api/semester-status/second-semester');
          if (response.ok) {
            const data = await response.json();
            
            setIsSecondSemesterActive(data.isSecondSemesterActive);
          }
        } catch (error) {
          console.error("Failed to fetch second semester status:", error);
        }
      };

      checkSecondSemesterStatus(); // Check immediately on app load
      const intervalId = setInterval(checkSecondSemesterStatus, 30000); // Check again every 30 seconds

      return () => clearInterval(intervalId);
    }, []);

    useEffect(() => {
      // This function fetches the latest status from the backend
      const checkSummerSemesterStatus = async () => {
        try {
          const response = await fetch('/api/semester-status/summer-semester');
          if (response.ok) {
            const data = await response.json();
            
            setIsSummerSemesterActive(data.isSummerSemesterActive);
          }
        } catch (error) {
          console.error("Failed to fetch summer semester status:", error);
        }
      };

      checkSummerSemesterStatus(); // Check immediately on app load
      const intervalId = setInterval(checkSummerSemesterStatus, 30000); // Check again every 30 seconds

      return () => clearInterval(intervalId);
    }, []);


    const login = (name: string, role: string, department: string, email: string) => {
      
      setRole(role);
      setName(name);
      setEmail(email);
      setDepartment(department);
    };

    const computeAllocationProgress = (allocationData: Semester[]): AllocationStat[] => {
      const stats: AllocationStat[] = [];

      allocationData?.forEach((semester) => {
        semester.programs?.forEach((program) => {
          let totalCourses = 0;
          let allocatedCourses = 0;

          program.levels.forEach((level) => {
            level.courses.forEach((course) => {
              totalCourses += 1;
              if (course.isAllocated) {
                allocatedCourses += 1;
              }
            });
          });

          stats.push({
            semesterName: semester.name,
            programName: program.name,
            unallocatedCourses: totalCourses - allocatedCourses,
            allocatedCourses,
            allocationRate: totalCourses > 0 ? parseFloat(((allocatedCourses / totalCourses) * 100).toFixed(1)) : 0,
            status: (totalCourses - allocatedCourses) === 0 ? "Completed": (totalCourses - allocatedCourses) === totalCourses ? "Not Started": "In Progress"
          });
        });
      });

      return stats;
    };

    // const overallAllocationProgress = (allocationData: Semester[]): OverallAllocationStat[] => {
    //   const stats: OverallAllocationStat[] = [];

    //   let totalCourses = 0;
    //   let allocatedCourses = 0;
    //   let totalPrograms = 0;

    //   allocationData?.forEach((semester) => {
    //     const sem1 = allocationData && allocationData.length > 0 ? allocationData[0].id : "";
    //     const sem2 = allocationData && allocationData.length > 1 ? allocationData[1].id : "";
    //     if(semester.id === sem1 || semester.id === sem2) {
    //       semester.programs?.forEach((program) => {
    //         if(semester.id === sem2) {
    //           totalPrograms += 1;
    //         }
            
    //         program.levels.forEach((level) => {
    //           level.courses.forEach((course) => {
    //             totalCourses += 1;
    //             if (course.isAllocated) {
    //               allocatedCourses += 1;
    //             }
    //           });
    //         });

            
    //       });
    //     }
    //   });

    //   stats.push({
    //     totalPrograms,
    //     unallocatedCourses: totalCourses - allocatedCourses,
    //     allocatedCourses,
    //     allocationRate: totalCourses > 0 ? parseFloat(((allocatedCourses / totalCourses) * 100).toFixed(1)) : 0,
    //   });

    //   return stats;
    // };

    const overallAllocationProgress = (allocationData: Semester[]): OverallAllocationStat[] => {
      // Handle cases with no data.
      if (!allocationData || allocationData.length === 0) {
          return [{
              totalPrograms: 0,
              unallocatedCourses: 0,
              allocatedCourses: 0,
              allocationRate: 0,
          }];
      }

      // Select only the first two semesters to process.
      //    .slice(0, 2) gracefully handles cases where there's only one semester.
      const relevantSemesters = allocationData.slice(0, 2);

      let totalCourses = 0;
      let allocatedCourses = 0;
      let totalPrograms = 0;

      // Loop ONLY over the relevant semesters.
      relevantSemesters.forEach((semester) => {
          // No need for an 'if' check here.

          // Add the number of programs in the current semester to the total.
          totalPrograms += semester.programs?.length ?? 0;

          semester.programs?.forEach((program) => {
              program.levels.forEach((level) => {
                  // Add the number of courses in the level to the total.
                  totalCourses += level.courses.length;
                  
                  // Count only the allocated courses.
                  level.courses.forEach((course) => {
                      if (course.isAllocated) {
                          allocatedCourses += 1;
                      }
                  });
              });
          });
      });
      
      // Calculate and return the final stats.
      const stats: OverallAllocationStat[] = [{
          totalPrograms,
          unallocatedCourses: totalCourses - allocatedCourses,
          allocatedCourses,
          allocationRate: totalCourses > 0 ? parseFloat(((allocatedCourses / totalCourses) * 100).toFixed(1)) : 0,
      }];

      return stats;
    };

    const isLevelFullyAllocated = (
      semesterId: string,
      programId: string,
      levelId: string,
      allocationData: any
    ): boolean => {
      const semester = allocationData?.find((s:any) => s.id === semesterId);
      const program = semester?.programs?.find((p:any) => p.id === programId);
      const level = program?.levels?.find((l:any) => l.id === levelId);
      if (!level) return false;

      return level.courses.every((course:any) => course.isAllocated);
    }

    const toggleSidebar = () => {
      setSidebarOpen(!sidebarOpen);
    };

    const toggleLogoutMenu = () => {
      setLogoutMenuOpen(!logoutMenuOpen);
    };

    const fetchSemesterData = async () => {
      const data = await apiFetch(`/api/allocation`);
      return data;
    };

    const fetchSemesterDataPrint = async (department_id: string) => {
      try {
        const selectedDepartment = {
          department_id: department_id,
        }
        const data = await apiFetch('/api/allocation/print', {
          method: 'POST',
          headers: {
          'Content-Type': 'application/json',
          },
          body: JSON.stringify(selectedDepartment),
        });
         
        return data
      } catch (error) {
          console.error('Failed to fetch departments data:', error);
      }

      // const data = await apiFetch(`/api/allocation`);
      // return data;
    };

    const fetchLecturers = async () => {
      const data = await apiFetch(`/api/lecturers`);
      return data;
    };

    const fetchAllLecturers = async () => {
      const data = await apiFetch(`/api/lecturers/all`);
      return data;
    };

    const fetchClassOptions = async () => {
      const data = await apiFetch('/api/allocation/class-options', {
        method: 'POST',
        headers: {
        'Content-Type': 'application/json',
        },
        body: JSON.stringify({utoken, uid}),
      });
      return data;
    };

    const fetchFaculty = async () => {
      const data = await apiFetch('/api/lecturers/umis-list', {
        method: 'POST',
        headers: {
        'Content-Type': 'application/json',
        },
        body: JSON.stringify({utoken, uid}),
      });
      return data;
    };

    const fetchSemesterDataDE = async () => {
      const apiUrl = process.env.NEXT_PUBLIC_DE_ALLOCATION_API;
      if (!apiUrl) throw new Error('NEXT_PUBLIC_DE_ALLOCATION_API is not set');
      const res = await fetch(apiUrl);
      if (!res.ok) throw new Error('Network error');
      return await res.json();
    };

    // const fetchProgramSA = async () => {
    //   const apiUrl = process.env.NEXT_PUBLIC_SA_COURSES_API;
    //   if (!apiUrl) throw new Error('NEXT_PUBLIC_PROGRAM_SA_API is not set');
    //   const res = await fetch(apiUrl);
    //   if (!res.ok) throw new Error('Network error');
    //   return await res.json();
    // };

    const fetchSemesters = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/semester');
          setSemesterData(data); // Update state with fetched data
          return data
      } catch (error) {
          console.error('Failed to fetch semesters:', error);
      }
    };

    const fetchLevels = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/level');
          setLevelData(data);
          return data
      } catch (error) {
          console.error('Failed to fetch levels:', error);
      }
    };

    const fetchSchools = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/school');
          setSchoolData(data.schools); // Update state with fetched data
          return data
      } catch (error) {
          console.error('Failed to fetch schools:', error);
      }
    };

    const [schoolNameData, setSchoolNameData] = useState<SchoolTypes | null>(null);

    // Fetch school names for the combobox
    const fetchSchoolName = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/school/names');
          setSchoolNameData(data.schools); // Update state with fetched data
          return data.schools
      } catch (error) {
          console.error('Failed to fetch schools:', error);
      }
    };

    const fetchSchoolNameAdmin = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/school/names/admin');
          return data.schools
      } catch (error) {
          console.error('Failed to fetch schools:', error);
      }
    };

    const [departmentData, setDepartmentData] = useState<DepartmentType | null>(null);
    const [programData, setProgramData] = useState<DepartmentType | null>(null);
    const [specializationData, setSpecializationData] = useState<DepartmentType | null>(null);

    const fetchDepartments = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/department');
          setDepartmentData(data.departments); 
          return data.departments
      } catch (error) {
          console.error('Failed to fetch departments:', error);
      }
    };

    const fetchAdminDepartments = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/department/admin');
          setDepartmentData(data.departments); 
          return data.departments
      } catch (error) {
          console.error('Failed to fetch departments:', error);
      }
    };


    const [showDeptCombo, setShowDeptCombo] = useState(false);
    const [showProgCombo, setShowProgCombo] = useState(false);
    
    // Fetch department names for the combobox
    const fetchDepartmentName = async () => {
      try {
      
        const data = await apiFetch('/api/manage-uploads/department/names');
        
        return data.departments
      } catch (error) {
          console.error('Failed to fetch departments:', error);
      }
    };

    const fetchDepartmentNameBySchool = async (school: string) => {
      try {
        const selectedSchool = {
          school_id: school,
        }
        const data = await apiFetch('/api/manage-uploads/department/names', {
          method: 'POST',
          headers: {
          'Content-Type': 'application/json',
          },
          body: JSON.stringify(selectedSchool),
        });
        setShowDeptCombo(true); 
        return data.departments
      } catch (error) {
          console.error('Failed to fetch departments:', error);
      }
    };

    const fetchPrograms = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/program');
          setProgramData(data.programs); 
          return data.programs
      } catch (error) {
          console.error('Failed to fetch programs:', error);
      }
    };

    const fetchProgramSA = async (department: string) => {
      try {
        const selectedDept = {
          department: department,
        }

        const data = await apiFetch('/api/special-allocation/program', {
          method: 'POST',
          headers: {
          'Content-Type': 'application/json',
          },
          body: JSON.stringify(selectedDept)
        });
           
          return data.programs
      } catch (error) {
          console.error('Failed to fetch programs:', error);
      }
    };

    const fetchCourseSA = async (bulletin: string, program: string, semester: string) => {
      try {
        const bullParams = {
          bulletin: bulletin,
          program: program,
          semester: semester,
        }
        const data = await apiFetch('/api/special-allocation/courses', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(bullParams),
        });
        return data.levels
      } catch (error) {
        console.error('Failed to fetch special allocation courses:', error);
        throw error;
      }
    };

    const fetchDepAllocations = async (department: string, semester: string) => {
      try {
        const bullParams = {
          department: department,
          semester: semester,
        }
        const data = await apiFetch('/api/allocation/get-by-department', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(bullParams),
        });
        return data
      } catch (error) {
        console.error('Failed to fetch special allocation courses:', error);
        throw error;
      }
    };

    const fetchDepCourses = async (department: string, semester: string) => {
      try {
        const courseParams = {
          department: department,
          semester: semester,
        }
        const data = await apiFetch('/api/manage-uploads/course/vet', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(courseParams),
        });
        return data
      } catch (error) {
        console.error('Failed to fetch departments courses:', error);
        throw error;
      }
    };

    const fetchAllocationStatus = async (semester: string) => {
      try {
        // const semester_data = {
        //   semester: semester,
        // }
        const data = await apiFetch(`/api/allocation/status?semesterId=${semester}`);
        
        return data
      } catch (error) {
        console.error('Failed to fetch special allocation courses:', error);
        throw error;
      }
    };

    const fetchSummerAllocationStatus = async (semester: string) => {
      try {
        // const semester_data = {
        //   semester: semester,
        // }
        const data = await apiFetch(`/api/allocation/status/summer?semesterName=${semester}`);
        
        return data
      } catch (error) {
        console.error('Failed to fetch special allocation courses:', error);
        throw error;
      }
    };

    const fetchSpecializations = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/specialization');
          
          setSpecializationData(data.specializations); 
          return data
      } catch (error) {
          console.error('Failed to fetch specializations:', error);
      }
    };

    const [courseTypeData, setCourseTypeData] = useState<CourseTypeType | null>(null);

    const fetchCourseTypes = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/course-type');
          
          setCourseTypeData(data); 
          return data
      } catch (error) {
          console.error('Failed to fetch course types:', error);
      }
    };

    const fetchProgramName = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/program/names');
          
          // setProgramData(data.programs); 
          return data.programs
      } catch (error) {
          console.error('Failed to fetch programs:', error);
      }
    };

    const fetchSpecializationName = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/specialization/names');
          
          return data.specializations
      } catch (error) {
          console.error('Failed to fetch specializations:', error);
      }
    };

    const fetchProgramNameByDepartment = async (department: string) => {
      try {
        const selectedDept = {
          department_id: department,
        }
        const data = await apiFetch('/api/manage-uploads/program/names', {
          method: 'POST',
          headers: {
          'Content-Type': 'application/json',
          },
          body: JSON.stringify(selectedDept)
        });
        
        setShowProgCombo(true); 
        return data.programs
      } catch (error) {
          console.error('Failed to fetch programs:', error);
      }
    };

    const [showSpecCombo, setShowSpecCombo] = useState(false);

    const fetchSpecializationNameByProgram = async (program: string) => {
      try {
        const selectedProg = {
          program_id: program,
        }
        const data = await apiFetch('/api/manage-uploads/specialization/names', {
          method: 'POST',
          headers: {
          'Content-Type': 'application/json',
          },
          body: JSON.stringify(selectedProg)
        });
        
        setShowSpecCombo(true); 
        return data.specializations
      } catch (error) {
          console.error('Failed to fetch specializations:', error);
      }
    };

    const fetchBulletinName = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/bulletin/names');
          
          return data.bulletins
      } catch (error) {
          console.error('Failed to fetch bulletins:', error);
      }
    };

    const fetchSession = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/session');
          
          // setProgramData(data.programs); 
          return data.session
      } catch (error) {
          console.error('Failed to fetch programs:', error);
      }
    };

    const fetchCourses = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/course');
          
          return data
      } catch (error) {
          console.error('Failed to fetch courses:', error);
      }
    };

    const fetchCoursesMain = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/course/main');
          
          return data
      } catch (error) {
          console.error('Failed to fetch courses:', error);
      }
    };

    const fetchCoursesMainList = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/course/main/list');
          
          return data?.courses
      } catch (error) {
          console.error('Failed to fetch courses:', error);
      }
    };

    const fetchUsers = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/user');
          
          return data
      } catch (error) {
          console.error('Failed to fetch users:', error);
      }
    };

    const [isUploading, setIsUploading] = useState(false);
    
    const [selectedOption, setSelectedOption] = React.useState(null);

    const fetchAdminUsers = async () => {
      try {
          const data = await apiFetch('/api/admin/users');
          
          return data
      } catch (error) {
          console.error('Failed to fetch admin users:', error);
      }
    };

    const fetchAllocatationStatusOverview = async () => {
      try {
          const data = await apiFetch('/api/allocation/status/overview');
          
          return data
      } catch (error) {
          console.error('Failed to fetch allocation status overview:', error);
      }
    };

    const fetchAllocatationMetrics = async () => {
      try {
          const data = await apiFetch('/api/allocation/metrics');
          
          return data
      } catch (error) {
          console.error('Failed to fetch allocation metrics:', error);
      }
    };

    const fetchDepartmentsForCourses = async () => {
      try {
          const data = await apiFetch('/api/manage-uploads/department/hods');
          
          return data
      } catch (error) {
          console.error('Failed to fetch allocation status overview:', error);
      }
    };

    const toggleMaintenanceMode = async () => {
      const newStatus = !isInMaintenace; // The state we want to set
      
      try {
        // Call the API endpoint that changes the setting
        const response = await fetch('/api/maintenance-status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ enable: newStatus }),
        });

        if (!response.ok) {
          // Show an error toast if the API call fails
          console.error("Failed to update maintenance mode");
          return;
        }
        
        // If the API call is successful, update our local state immediately.
        setIsInMaintenace(newStatus);
        // Add a success toast here
        
      } catch (error) {
        console.error("Error toggling maintenance mode:", error);
      }
    };

    const toggleCloseAllocationStatus = async () => {
      const newStatus = !isAllocationClosed; // The state we want to set
      
      try {
        // Call the API endpoint that changes the setting
        const response = await fetch('/api/close-allocation-status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ enable: newStatus }),
        });

        if (!response.ok) {
          console.error("Failed to update maintenance mode");
          return;
        }
        
        // If the API call is successful, update our local state immediately.
        setIsAllocationClosed(newStatus);
        
      } catch (error) {
        console.error("Error toggling maintenance mode:", error);
      }
    };

    const toggleFirstSemesterStatus = async () => {
      const newStatus = !isFirstSemesterActive; // The state we want to set
      
      try {
        // Call the API endpoint that changes the setting
        const response = await fetch('/api/semester-status/first-semester', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ enable: newStatus }),
        });

        if (!response.ok) {
          console.error("Failed to update first semester status");
          return;
        }
        
        // If the API call is successful, update our local state immediately.
        setIsFirstSemesterActive(newStatus);
        
      } catch (error) {
        console.error("Error toggling first semester status:", error);
      }
    };

    const toggleSecondSemesterStatus = async () => {
      const newStatus = !isSecondSemesterActive; // The state we want to set
      
      try {
        // Call the API endpoint that changes the setting
        const response = await fetch('/api/semester-status/second-semester', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ enable: newStatus }),
        });

        if (!response.ok) {
          console.error("Failed to update second semester status");
          return;
        }
        
        // If the API call is successful, update our local state immediately.
        setIsSecondSemesterActive(newStatus);
        
      } catch (error) {
        console.error("Error toggling second semester status:", error);
      }
    };

    const toggleSummerSemesterStatus = async () => {
      const newStatus = !isSummerSemesterActive; // The state we want to set
      
      try {
        // Call the API endpoint that changes the setting
        const response = await fetch('/api/semester-status/summer-semester', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ enable: newStatus }),
        });

        if (!response.ok) {
          console.error("Failed to update summer semester status");
          return;
        }
        
        // If the API call is successful, update our local state immediately.
        setIsSummerSemesterActive(newStatus);
        
      } catch (error) {
        console.error("Error toggling summer semester status:", error);
      }
    };

    const [isViewUMISFacultyOpen, setIsViewUMISFacultyOpen] = React.useState(false);

    return (
        <AppContext.Provider
            value={{
                sidebarOpen,
                toggleSidebar,
                pageHeader, setPageHeader,
                pageHeaderPeriod, setPageHeaderPeriod,
                selectedCourse, setSelectedCourse,
                allocateCourse, setAllocateCourse,
                groups, setGroups, isLevelFullyAllocated, computeAllocationProgress,
                overallAllocationProgress, fetchSemesterData, fetchSemesterDataDE,
                prevPath, setPrevPath, selectedBulletin, setSelectedBulletin,
                programs, setPrograms, selectedProgram, setSelectedProgram, fetchProgramSA, fetchCourseSA,
                semesters, setSemesters, selectedSemester, setSelectedSemester,
                username, setUsername, password, setPassword,
                token, role, login, fetchLecturers, department, email, name,
                logoutMenuOpen, toggleLogoutMenu, sessionData, setSessionData,
                semesterData, setSemesterData, fetchSemesters, bulletinData, setBulletinData,
                fetchSchools, schoolData, setSchoolData, isUploading, setIsUploading,
                departmentData, setDepartmentData, fetchDepartments, schoolNameData, fetchSchoolName,
                selectedOption, setSelectedOption, programData, fetchPrograms, fetchDepartmentName,
                fetchProgramName, showDeptCombo, fetchDepartmentNameBySchool, fetchBulletinName, showProgCombo,
                fetchProgramNameByDepartment, fetchLevels, specializationData, fetchSpecializations, 
                                fetchSpecializationName, fetchSpecializationNameByProgram, showSpecCombo, fetchCourses,
                fetchUsers, fetchAdminUsers, fetchSchoolNameAdmin, fetchAdminDepartments,
                courseTypeData, fetchCourseTypes, levelData, fetchAllocationStatus, fetchAllocatationStatusOverview,
                setVetDepIDs, vetDepIDs, fetchDepAllocations, fetchDepartmentsForCourses, viewDepIDs, setViewDepIDs,
                fetchDepCourses, fetchAllLecturers, fetchSemesterDataPrint, fetchCoursesMain, isEditModalOpen, setIsEditModalOpen,
                isInMaintenace, setIsInMaintenace, toggleMaintenanceMode, fetchClassOptions, utoken, uid, setUToken, setUId,
                isAllocationClosed, setIsAllocationClosed, toggleCloseAllocationStatus, fetchAllocatationMetrics, fetchSession,
                fetchCoursesMainList,                isFirstSemesterActive, toggleFirstSemesterStatus, isSecondSemesterActive, toggleSecondSemesterStatus,
                isSummerSemesterActive, toggleSummerSemesterStatus, fetchSummerAllocationStatus, fetchFaculty, isViewUMISFacultyOpen, setIsViewUMISFacultyOpen
            }}
        >
            { children }
        </AppContext.Provider>
    )
}

export const useAppContext = () => useContext(AppContext)