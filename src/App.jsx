import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from '@/components/ProtectedRoute';
import Layout from '@/components/Layout';
import UserLayout from '@/components/UserLayout';
import { RoleRedirect, AdminGuard } from '@/components/RoleRouting';

// Admin page imports
import Dashboard from './pages/Dashboard';
import QuotationList from './pages/QuotationList';
import QuotationForm from './pages/QuotationForm';
import QuotationView from './pages/QuotationView';
import ServiceCatalogAdmin from './pages/ServiceCatalogAdmin';
import CRM from './pages/CRM';
import Customers from './pages/Customers';
import Payments from './pages/Payments';
import Appointments from './pages/Appointments';
import Analytics from './pages/Analytics';
import Documents from './pages/Documents';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import BusinessConsultancy from './pages/BusinessConsultancy';
import AdminApplications from './pages/AdminApplications';
import AdminCustomers from './pages/AdminCustomers';
import AdminProfile from './pages/AdminProfile';
import EmployeeManagement from './pages/EmployeeManagement';

// User page imports
import Welcome from './pages/Welcome';
import UserDashboard from './pages/UserDashboard';
import PropertyHub from './pages/PropertyHub';
import PropertyDetail from './pages/PropertyDetail';
import SellProperty from './pages/SellProperty';
import FranchiseConnect from './pages/FranchiseConnect';
import FranchiseDetail from './pages/FranchiseDetail';
import SolutionsCatalog from './pages/SolutionsCatalog';
import ConsultancyBooking from './pages/ConsultancyBooking';

// New enterprise module imports
import MSMEServices from './pages/MSMEServices';
import ImportExportServices from './pages/ImportExportServices';
import Registrations from './pages/Registrations';
import CareerServices from './pages/CareerServices';
import ServiceDetail from './pages/ServiceDetail';
import RawMaterialMarketplace from './pages/RawMaterialMarketplace';
import RawMaterialDetail from './pages/RawMaterialDetail';
import Assessments from './pages/Assessments';
import ResumeBuilder from './pages/ResumeBuilder';
import Login from './pages/Login';

// Project Management imports
import Projects from './pages/Projects';
import ProjectCreate from './pages/ProjectCreate';
import ProjectDetail from './pages/ProjectDetail';
import MyProjects from './pages/MyProjects';
import DailyUpdate from './pages/DailyUpdate';

// Prerana CargoLink imports
import CargoDashboard from './pages/cargo/CargoDashboard';
import BookTransport from './pages/cargo/BookTransport';
import FindLoads from './pages/cargo/FindLoads';
import MyBookings from './pages/cargo/MyBookings';
import MyVehicles from './pages/cargo/MyVehicles';
import AvailableTransporters from './pages/cargo/AvailableTransporters';
import LiveTracking from './pages/cargo/LiveTracking';
import CargoMessages from './pages/cargo/CargoMessages';
import CargoPayments from './pages/cargo/CargoPayments';
import CargoRatings from './pages/cargo/CargoRatings';
import CargoLinkHome from './pages/cargo/CargoLinkHome';
import ShareLoad from './pages/cargo/ShareLoad';
import BrowseLoads from './pages/cargo/BrowseLoads';
import LoadDetail from './pages/cargo/LoadDetail';
import LoadOwnerDashboard from './pages/cargo/LoadOwnerDashboard';
import LoadCustomerDashboard from './pages/cargo/LoadCustomerDashboard';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        {/* Role-based redirect at root */}
        <Route path="/" element={<RoleRedirect />} />

        {/* Admin routes (guarded) */}
        <Route element={<AdminGuard />}>
          <Route element={<Layout />}>
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/quotations" element={<QuotationList />} />
            <Route path="/quotations/new" element={<QuotationForm />} />
            <Route path="/quotations/:id" element={<QuotationView />} />
            <Route path="/quotations/:id/edit" element={<QuotationForm />} />
            <Route path="/admin/catalog" element={<ServiceCatalogAdmin />} />
            <Route path="/admin/applications" element={<AdminApplications />} />
            <Route path="/admin/customers" element={<AdminCustomers />} />
            <Route path="/admin/profile" element={<AdminProfile />} />
            <Route path="/admin/employees" element={<EmployeeManagement />} />
            <Route path="/crm" element={<CRM />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/appointments" element={<Appointments />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/documents" element={<Documents />} />
            <Route path="/consultancy" element={<BusinessConsultancy />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/settings" element={<Settings />} />
            {/* Project Management */}
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/new" element={<ProjectCreate />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/my-projects" element={<MyProjects />} />
            <Route path="/daily-update" element={<DailyUpdate />} />
            {/* Prerana CargoLink */}
            <Route path="/cargo" element={<CargoDashboard />} />
            <Route path="/cargo/book" element={<BookTransport />} />
            <Route path="/cargo/find-loads" element={<FindLoads />} />
            <Route path="/cargo/my-bookings" element={<MyBookings />} />
            <Route path="/cargo/my-vehicles" element={<MyVehicles />} />
            <Route path="/cargo/transporters" element={<AvailableTransporters />} />
            <Route path="/cargo/tracking" element={<LiveTracking />} />
            <Route path="/cargo/messages" element={<CargoMessages />} />
            <Route path="/cargo/payments" element={<CargoPayments />} />
            <Route path="/cargo/ratings" element={<CargoRatings />} />
            {/* Share Your Load Marketplace */}
            <Route path="/cargo/share-home" element={<CargoLinkHome />} />
            <Route path="/cargo/share-load" element={<ShareLoad />} />
            <Route path="/cargo/browse-loads" element={<BrowseLoads />} />
            <Route path="/cargo/loads/:id" element={<LoadDetail />} />
            <Route path="/cargo/load-owner" element={<LoadOwnerDashboard />} />
            <Route path="/cargo/load-customer" element={<LoadCustomerDashboard />} />
          </Route>
        </Route>

        {/* User routes */}
        <Route element={<UserLayout />}>
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/properties" element={<PropertyHub />} />
          <Route path="/properties/:id" element={<PropertyDetail />} />
          <Route path="/sell-property" element={<SellProperty />} />
          <Route path="/franchises" element={<FranchiseConnect />} />
          <Route path="/franchises/:id" element={<FranchiseDetail />} />
          <Route path="/solutions" element={<SolutionsCatalog />} />
          <Route path="/consultation" element={<ConsultancyBooking />} />
          {/* New enterprise modules */}
          <Route path="/msme" element={<MSMEServices />} />
          <Route path="/msme/:serviceName" element={<ServiceDetail moduleKey="msme" />} />
          <Route path="/import-export" element={<ImportExportServices />} />
          <Route path="/import-export/:serviceName" element={<ServiceDetail moduleKey="import_export" />} />
          <Route path="/registrations" element={<Registrations />} />
          <Route path="/registrations/:serviceName" element={<ServiceDetail moduleKey="registrations" />} />
          <Route path="/career" element={<CareerServices />} />
          <Route path="/career/:serviceName" element={<ServiceDetail moduleKey="career" />} />
          <Route path="/marketplace" element={<RawMaterialMarketplace />} />
          <Route path="/marketplace/:id" element={<RawMaterialDetail />} />
          <Route path="/assessments" element={<Assessments />} />
          <Route path="/resume-builder" element={<ResumeBuilder />} />
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App