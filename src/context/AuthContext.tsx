import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, Role, Student, Staff } from '../types';
import {
  DEFAULT_ADMIN_PROFILE,
  DEFAULT_STAFF_PROFILE,
  DEFAULT_STUDENT_PROFILE,
  SEED_STAFF,
  SEED_STUDENTS,
} from '../services/seedData';
import { db } from '../services/db';

interface AuthContextType {
  user: UserProfile | null;
  role: Role | null;
  isAuthenticated: boolean;
  login: (email: string, role: Role) => Promise<boolean>;
  quickDemoLogin: (role: Role, specificId?: string) => void;
  logout: () => void;
  updateCurrentUser: (updates: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('campus360_active_user');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    // Default to admin on first launch for full exploration, or null for landing page
    return DEFAULT_ADMIN_PROFILE;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('campus360_active_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('campus360_active_user');
    }
  }, [user]);

  const login = async (email: string, role: Role): Promise<boolean> => {
    if (role === 'ADMIN') {
      setUser({
        ...DEFAULT_ADMIN_PROFILE,
        email,
      });
      return true;
    } else if (role === 'STAFF') {
      const foundStaff = db.getStaff().find((s) => s.email.toLowerCase() === email.toLowerCase()) || SEED_STAFF[0];
      setUser({
        id: foundStaff.userId,
        email: foundStaff.email,
        fullName: foundStaff.name,
        role: 'STAFF',
        avatarUrl: foundStaff.avatarUrl,
        phone: foundStaff.phone,
        departmentId: foundStaff.departmentId,
        departmentName: foundStaff.departmentName,
        createdAt: foundStaff.joiningDate,
        staffDetails: foundStaff,
      });
      return true;
    } else if (role === 'STUDENT') {
      const foundStudent =
        db.getStudents().find((s) => s.email.toLowerCase() === email.toLowerCase() || s.registerNumber === email) ||
        SEED_STUDENTS[0];
      setUser({
        id: foundStudent.userId,
        email: foundStudent.email,
        fullName: foundStudent.fullName,
        role: 'STUDENT',
        avatarUrl: foundStudent.avatarUrl,
        phone: foundStudent.phone,
        departmentId: foundStudent.departmentId,
        departmentName: foundStudent.departmentName,
        createdAt: foundStudent.admissionDate,
        studentDetails: foundStudent,
      });
      return true;
    }
    return false;
  };

  const quickDemoLogin = (targetRole: Role, specificId?: string) => {
    if (targetRole === 'ADMIN') {
      setUser(DEFAULT_ADMIN_PROFILE);
    } else if (targetRole === 'STAFF') {
      const staffMember = specificId
        ? db.getStaff().find((s) => s.id === specificId) || SEED_STAFF[0]
        : SEED_STAFF[0];
      setUser({
        id: staffMember.userId,
        email: staffMember.email,
        fullName: staffMember.name,
        role: 'STAFF',
        avatarUrl: staffMember.avatarUrl,
        phone: staffMember.phone,
        departmentId: staffMember.departmentId,
        departmentName: staffMember.departmentName,
        createdAt: staffMember.joiningDate,
        staffDetails: staffMember,
      });
    } else if (targetRole === 'STUDENT') {
      const studentMember = specificId
        ? db.getStudents().find((s) => s.id === specificId) || SEED_STUDENTS[0]
        : SEED_STUDENTS[0];
      setUser({
        id: studentMember.userId,
        email: studentMember.email,
        fullName: studentMember.fullName,
        role: 'STUDENT',
        avatarUrl: studentMember.avatarUrl,
        phone: studentMember.phone,
        departmentId: studentMember.departmentId,
        departmentName: studentMember.departmentName,
        createdAt: studentMember.admissionDate,
        studentDetails: studentMember,
      });
    }
  };

  const logout = () => {
    setUser(null);
  };

  const updateCurrentUser = (updates: Partial<UserProfile>) => {
    if (!user) return;
    setUser((prev) => (prev ? { ...prev, ...updates } : null));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isAuthenticated: !!user,
        login,
        quickDemoLogin,
        logout,
        updateCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
