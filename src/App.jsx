import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { MotionConfig } from 'motion/react';
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary.jsx';
import DemoPanel from './demo/DemoPanel.jsx';
import RequireAuth from './auth/RequireAuth.jsx';
import ToastProvider from './components/Toast/ToastProvider.jsx';

const Home = lazy(() => import('./pages/home/Home.jsx'));
const SignIn = lazy(() => import('./pages/auth/SignIn.jsx'));
const AllReviews = lazy(() => import('./pages/reviews/AllReviews.jsx'));
const NewReview = lazy(() => import('./pages/reviews/NewReview.jsx'));
const ReviewBuilder = lazy(() => import('./pages/reviews/ReviewBuilder.jsx'));
const PackageBuilder = lazy(() => import('./pages/reviews/package/PackageBuilder.jsx'));
const TaskListBuilder = lazy(() => import('./pages/reviews/tasks/TaskListBuilder.jsx'));
const BuilderPlaceholder = lazy(() => import('./pages/reviews/BuilderPlaceholder.jsx'));
const ReviewDetails = lazy(() => import('./pages/reviews/ReviewDetails.jsx'));
const ReviewSectionPlaceholder = lazy(() => import('./pages/reviews/ReviewSectionPlaceholder.jsx'));
const TaskList = lazy(() => import('./pages/tasks/TaskList.jsx'));
const TaskExecution = lazy(() => import('./pages/tasks/TaskExecution.jsx'));
const Conversation = lazy(() => import('./pages/tasks/Conversation.jsx'));
const DesignSystem = lazy(() => import('./pages/system/DesignSystem.jsx'));
const NotFound = lazy(() => import('./pages/system/NotFound.jsx'));

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <ErrorBoundary>
          <Suspense fallback={<div className="route-loading" aria-busy="true" />}>
            <Routes>
              <Route path="/signin" element={<SignIn />} />
              <Route path="/design-system" element={<DesignSystem />} />
              <Route element={<RequireAuth />}>
                <Route path="/" element={<Home />} />
                <Route path="/reviews" element={<AllReviews />} />
                <Route path="/reviews/new" element={<NewReview />} />
                <Route path="/reviews/:id/builder" element={<ReviewBuilder />} />
                <Route path="/reviews/:id/builder/package" element={<PackageBuilder />} />
                <Route path="/reviews/:id/builder/tasks" element={<TaskListBuilder />} />
                <Route path="/reviews/:id/builder/:section" element={<BuilderPlaceholder />} />
                <Route path="/reviews/:id" element={<ReviewDetails />} />
                <Route path="/reviews/:id/tasks" element={<TaskList />} />
                <Route path="/reviews/:id/tasks/:taskId" element={<TaskExecution />} />
                <Route path="/reviews/:id/:section" element={<ReviewSectionPlaceholder />} />
                <Route path="/conversations/:id/:taskId" element={<Conversation />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
        <DemoPanel />
      </ToastProvider>
    </MotionConfig>
  );
}
