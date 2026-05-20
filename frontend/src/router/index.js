import { createRouter, createWebHistory } from 'vue-router';
import AppShell from '../components/layout/AppShell.vue';
import NotFoundPage from '../pages/NotFoundPage.vue';
import CompanyRegistrationPage from '../modules/central/pages/CompanyRegistrationPage.vue';
import TenantDashboardPage from '../modules/tenant/pages/TenantDashboardPage.vue';
import TenantLoginPage from '../modules/tenant/pages/TenantLoginPage.vue';
import TenantRegisterPage from '../modules/tenant/pages/TenantRegisterPage.vue';

export function createAppRouter(app) {
    const router = createRouter({
        history: createWebHistory(),
        routes: [
            {
                path: '/',
                component: AppShell,
                props: () => ({
                    eyebrow: app.isCentralMode.value ? 'Central frontend' : 'Tenant frontend',
                    title: app.isCentralMode.value
                        ? 'Create company, subdomain, and tenant database'
                        : 'Tenant login and isolated CRUD',
                    description: app.isCentralMode.value
                        ? 'This frontend talks to the Laravel backend API from a separate folder and creates a MySQL tenant database per company.'
                        : 'This frontend is running on the tenant subdomain and all API calls go to the tenant backend host.',
                    metaItems: [
                        `Frontend host: ${app.currentHost}`,
                        `API base: ${app.apiBase.value}`,
                    ],
                    message: app.message,
                    errors: app.errors,
                }),
                children: [
                    {
                        path: '',
                        name: 'home',
                        redirect: () => {
                            if (app.isCentralMode.value) {
                                return { name: 'company-register' };
                            }

                            return app.authUser.value
                                ? { name: 'tenant-dashboard' }
                                : { name: 'tenant-login' };
                        },
                    },
                    {
                        path: 'register-company',
                        name: 'company-register',
                        component: CompanyRegistrationPage,
                        props: () => ({
                            companyForm: app.companyForm,
                            companyResult: app.companyResult.value,
                            isLoading: app.loading.company,
                        }),
                        beforeEnter: () => {
                            if (!app.isCentralMode.value) {
                                return app.authUser.value
                                    ? { name: 'tenant-dashboard' }
                                    : { name: 'tenant-login' };
                            }
                        },
                    },
                    {
                        path: 'login',
                        name: 'tenant-login',
                        component: TenantLoginPage,
                        props: () => ({
                            form: app.loginForm,
                            isLoading: app.loading.login,
                        }),
                        beforeEnter: () => {
                            if (app.isCentralMode.value) {
                                return { name: 'company-register' };
                            }
                        },
                    },
                    {
                        path: 'register',
                        name: 'tenant-register',
                        component: TenantRegisterPage,
                        props: () => ({
                            form: app.userForm,
                            isLoading: app.loading.register,
                        }),
                        beforeEnter: () => {
                            if (app.isCentralMode.value) {
                                return { name: 'company-register' };
                            }
                        },
                    },
                    {
                        path: 'dashboard',
                        name: 'tenant-dashboard',
                        component: TenantDashboardPage,
                        props: () => ({
                            user: app.authUser.value,
                            projects: app.projects.value,
                            projectForm: app.projectForm,
                            editingProjectId: app.editingProjectId.value,
                            isLoading: app.loading.project,
                        }),
                        beforeEnter: async () => {
                            if (app.isCentralMode.value) {
                                return { name: 'company-register' };
                            }

                            const ok = await app.ensureAuthenticated();

                            if (!ok) {
                                return { name: 'tenant-login' };
                            }
                        },
                    },
                ],
            },
            {
                path: '/:pathMatch(.*)*',
                name: 'not-found',
                component: NotFoundPage,
            },
        ],
    });

    router.beforeEach(async (to) => {
        if (app.isCentralMode.value) {
            if (to.name === 'tenant-login' || to.name === 'tenant-register' || to.name === 'tenant-dashboard') {
                return { name: 'company-register' };
            }

            return true;
        }

        const guestOnlyRoutes = new Set(['tenant-login', 'tenant-register']);
        const protectedRoutes = new Set(['tenant-dashboard']);
        const isAuthenticated = await app.ensureAuthenticated();

        if (guestOnlyRoutes.has(to.name) && isAuthenticated) {
            return { name: 'tenant-dashboard' };
        }

        if (protectedRoutes.has(to.name) && !isAuthenticated) {
            return { name: 'tenant-login' };
        }

        if (to.name === 'home') {
            return isAuthenticated
                ? { name: 'tenant-dashboard' }
                : { name: 'tenant-login' };
        }

        return true;
    });

    return router;
}
