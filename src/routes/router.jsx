import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '../components/layout/RootLayout';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { PrivateRoute } from './PrivateRoute';
import { GuestRoute } from './GuestRoute';
import { RoleRoute } from './RoleRoute';
import { HomePage } from '../pages/HomePage';
import { BloodDonationRequestsPage } from '../pages/BloodDonationRequestsPage';
import { DonationRequestDetailsPage } from '../pages/DonationRequestDetailsPage';
import { SearchPage } from '../pages/SearchPage';
import { FundingPage } from '../pages/FundingPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ErrorPage } from '../pages/ErrorPage';
import { DashboardHomePage } from '../pages/dashboard/DashboardHomePage';
import { DashboardProfilePage } from '../pages/dashboard/DashboardProfilePage';
import { MyDonationRequestsPage } from '../pages/dashboard/MyDonationRequestsPage';
import { CreateDonationRequestPage } from '../pages/dashboard/CreateDonationRequestPage';
import { EditDonationRequestPage } from '../pages/dashboard/EditDonationRequestPage';
import { AllUsersPage } from '../pages/dashboard/AllUsersPage';
import { AllDonationRequestsPage } from '../pages/dashboard/AllDonationRequestsPage';

const rawBaseUrl = (import.meta.env.BASE_URL || '/').trim();
const routerBasename =
  rawBaseUrl !== '/' ? rawBaseUrl.replace(/\/+$/, '') : undefined;

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <RootLayout />,
      errorElement: <ErrorPage />,
      children: [
        { index: true, element: <HomePage /> },
        { path: 'donation-requests', element: <BloodDonationRequestsPage /> },
        {
          path: 'donation-requests/:id',
          element: (
            <PrivateRoute>
              <DonationRequestDetailsPage />
            </PrivateRoute>
          ),
        },
        { path: 'search', element: <SearchPage /> },
        {
          path: 'funding',
          element: (
            <PrivateRoute>
              <FundingPage />
            </PrivateRoute>
          ),
        },
        {
          path: 'login',
          element: (
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          ),
        },
        {
          path: 'register',
          element: (
            <GuestRoute>
              <RegisterPage />
            </GuestRoute>
          ),
        },
      ],
    },
    {
      path: '/dashboard',
      element: (
        <PrivateRoute>
          <DashboardLayout />
        </PrivateRoute>
      ),
      errorElement: <ErrorPage />,
      children: [
        { index: true, element: <DashboardHomePage /> },
        { path: 'profile', element: <DashboardProfilePage /> },
        {
          path: 'my-donation-requests',
          element: (
            <RoleRoute allowedRoles={['donor', 'admin']}>
              <MyDonationRequestsPage />
            </RoleRoute>
          ),
        },
        {
          path: 'create-donation-request',
          element: (
            <RoleRoute allowedRoles={['donor', 'admin']}>
              <CreateDonationRequestPage />
            </RoleRoute>
          ),
        },
        {
          path: 'edit-donation-request/:id',
          element: (
            <RoleRoute allowedRoles={['donor', 'admin']}>
              <EditDonationRequestPage />
            </RoleRoute>
          ),
        },
        {
          path: 'all-users',
          element: (
            <RoleRoute allowedRoles={['admin']}>
              <AllUsersPage />
            </RoleRoute>
          ),
        },
        {
          path: 'all-blood-donation-request',
          element: (
            <RoleRoute allowedRoles={['admin', 'volunteer']}>
              <AllDonationRequestsPage />
            </RoleRoute>
          ),
        },
      ],
    },
    {
      path: '*',
      element: <NotFoundPage />,
    },
  ],
  routerBasename ? { basename: routerBasename } : undefined
);
