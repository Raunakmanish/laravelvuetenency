import axios from 'axios';
import { computed, reactive, ref } from 'vue';

export function useTenantApp() {
    const centralDomains = (import.meta.env.VITE_CENTRAL_DOMAINS ?? 'lvh.me,localhost,127.0.0.1')
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean);

    const currentHost = window.location.hostname;
    const isCentralMode = computed(() => centralDomains.includes(currentHost));
    const apiBase = computed(() => {
        const scheme = import.meta.env.VITE_API_SCHEME ?? 'http';
        const port = import.meta.env.VITE_API_PORT ?? '8000';

        return `${scheme}://${currentHost}:${port}/api`;
    });

    const message = reactive({ text: '', type: 'info' });
    const errors = ref([]);
    const loading = reactive({
        company: false,
        login: false,
        register: false,
        project: false,
    });

    const companyForm = reactive({
        company_name: '',
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const loginForm = reactive({
        email: '',
        password: '',
    });

    const userForm = reactive({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const projectForm = reactive({
        name: '',
        description: '',
        status: 'draft',
    });

    const authUser = ref(null);
    const companyResult = ref(null);
    const projects = ref([]);
    const editingProjectId = ref(null);

    const tokenKey = computed(() => `tenant-token:${window.location.host}`);
    const authHeaders = computed(() => localStorage.getItem(tokenKey.value)
        ? { Authorization: `Bearer ${localStorage.getItem(tokenKey.value)}` }
        : {});

    const api = axios.create({
        headers: { Accept: 'application/json' },
    });

    function setMessage(text, type = 'info') {
        message.text = text;
        message.type = type;
    }

    function clearFeedback() {
        errors.value = [];
        setMessage('');
    }

    function setErrors(error) {
        const responseErrors = error?.response?.data?.errors;
        errors.value = responseErrors
            ? Object.values(responseErrors).flat()
            : [error?.response?.data?.message || error?.message || 'Something went wrong.'];
    }

    async function registerCompany() {
        clearFeedback();
        loading.company = true;

        try {
            const { data } = await api.post(`${apiBase.value}/tenants/register`, companyForm);
            companyResult.value = data;
            setMessage(data.message, 'success');
        } catch (error) {
            setErrors(error);
        } finally {
            loading.company = false;
        }
    }

    async function login() {
        clearFeedback();
        loading.login = true;

        try {
            const { data } = await api.post(`${apiBase.value}/login`, loginForm);
            localStorage.setItem(tokenKey.value, data.token);
            authUser.value = data.user;
            setMessage(data.message, 'success');
            await loadProjects();
            return true;
        } catch (error) {
            setErrors(error);
            return false;
        } finally {
            loading.login = false;
        }
    }

    async function registerUser() {
        clearFeedback();
        loading.register = true;

        try {
            const { data } = await api.post(`${apiBase.value}/register`, userForm);
            localStorage.setItem(tokenKey.value, data.token);
            authUser.value = data.user;
            setMessage(data.message, 'success');
            await loadProjects();
            return true;
        } catch (error) {
            setErrors(error);
            return false;
        } finally {
            loading.register = false;
        }
    }

    async function loadProjects() {
        const { data } = await api.get(`${apiBase.value}/projects`, {
            headers: authHeaders.value,
        });

        projects.value = data;
    }

    async function loadCurrentUser() {
        const { data } = await api.get(`${apiBase.value}/me`, {
            headers: authHeaders.value,
        });

        authUser.value = data.user;
        return data.user;
    }

    async function saveProject() {
        clearFeedback();
        loading.project = true;

        try {
            if (editingProjectId.value) {
                await api.put(`${apiBase.value}/projects/${editingProjectId.value}`, projectForm, {
                    headers: authHeaders.value,
                });
            } else {
                await api.post(`${apiBase.value}/projects`, projectForm, {
                    headers: authHeaders.value,
                });
            }

            setMessage(editingProjectId.value ? 'Project updated successfully.' : 'Project created successfully.', 'success');
            resetProjectForm();
            await loadProjects();
        } catch (error) {
            setErrors(error);
        } finally {
            loading.project = false;
        }
    }

    function editProject(project) {
        editingProjectId.value = project.id;

        Object.assign(projectForm, {
            name: project.name,
            description: project.description ?? '',
            status: project.status,
        });
    }

    async function deleteProject(id) {
        clearFeedback();

        try {
            await api.delete(`${apiBase.value}/projects/${id}`, {
                headers: authHeaders.value,
            });
            setMessage('Project deleted successfully.', 'success');
            await loadProjects();
        } catch (error) {
            setErrors(error);
        }
    }

    async function logout() {
        clearFeedback();

        try {
            await api.post(`${apiBase.value}/logout`, {}, {
                headers: authHeaders.value,
            });
        } catch {
            // noop
        } finally {
            localStorage.removeItem(tokenKey.value);
            authUser.value = null;
            projects.value = [];
            resetProjectForm();
        }
    }

    async function ensureAuthenticated() {
        if (authUser.value) {
            return true;
        }

        if (!localStorage.getItem(tokenKey.value)) {
            return false;
        }

        try {
            await loadCurrentUser();
            await loadProjects();
            return true;
        } catch (error) {
            localStorage.removeItem(tokenKey.value);
            authUser.value = null;
            setErrors(error);
            return false;
        }
    }

    function resetProjectForm() {
        editingProjectId.value = null;
        Object.assign(projectForm, {
            name: '',
            description: '',
            status: 'draft',
        });
    }

    return {
        apiBase,
        authUser,
        companyForm,
        companyResult,
        currentHost,
        deleteProject,
        editProject,
        editingProjectId,
        ensureAuthenticated,
        errors,
        isCentralMode,
        loading,
        login,
        loginForm,
        logout,
        message,
        projectForm,
        projects,
        registerCompany,
        registerUser,
        saveProject,
        userForm,
    };
}
