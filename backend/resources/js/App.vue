<template>
    <main class="shell">
        <section class="hero">
            <p class="eyebrow">{{ modeLabel }}</p>
            <h1>{{ heading }}</h1>
            <p class="lead">{{ description }}</p>
            <div class="meta">
                <span>{{ host }}</span>
                <span v-if="tenant?.domain">Subdomain: {{ tenant.domain }}</span>
                <span v-if="tenant?.company_name">Company: {{ tenant.company_name }}</span>
            </div>
        </section>

        <section class="panel">
            <template v-if="mode === 'central'">
                <h2>Create a tenant company</h2>
                <form class="form-grid" @submit.prevent="registerCompany">
                    <label>
                        <span>Company name</span>
                        <input v-model="companyForm.company_name" type="text" placeholder="Acme Private Limited">
                    </label>
                    <label>
                        <span>Owner name</span>
                        <input v-model="companyForm.name" type="text" placeholder="Rajan Bansal">
                    </label>
                    <label>
                        <span>Email</span>
                        <input v-model="companyForm.email" type="email" placeholder="owner@example.com">
                    </label>
                    <label>
                        <span>Password</span>
                        <input v-model="companyForm.password" type="password" placeholder="Minimum 8 characters">
                    </label>
                    <label>
                        <span>Confirm password</span>
                        <input v-model="companyForm.password_confirmation" type="password" placeholder="Repeat password">
                    </label>
                    <button :disabled="loading.company" type="submit">
                        {{ loading.company ? 'Creating company...' : 'Create company' }}
                    </button>
                </form>
                <p v-if="companyResult" class="success">
                    {{ companyResult.message }} Login URL:
                    <a :href="companyResult.tenant.login_url">{{ companyResult.tenant.login_url }}</a>
                </p>
            </template>

            <template v-else>
                <div class="tabs">
                    <button :class="{ active: authMode === 'login' }" @click="authMode = 'login'">Login</button>
                    <button :class="{ active: authMode === 'register' }" @click="authMode = 'register'">Register user</button>
                </div>

                <form v-if="authMode === 'login'" class="form-grid" @submit.prevent="login">
                    <label>
                        <span>Email</span>
                        <input v-model="loginForm.email" type="email" placeholder="user@company.com">
                    </label>
                    <label>
                        <span>Password</span>
                        <input v-model="loginForm.password" type="password" placeholder="Your password">
                    </label>
                    <button :disabled="loading.login" type="submit">
                        {{ loading.login ? 'Logging in...' : 'Login' }}
                    </button>
                </form>

                <form v-else class="form-grid" @submit.prevent="registerUser">
                    <label>
                        <span>Name</span>
                        <input v-model="userForm.name" type="text" placeholder="Team member name">
                    </label>
                    <label>
                        <span>Email</span>
                        <input v-model="userForm.email" type="email" placeholder="member@company.com">
                    </label>
                    <label>
                        <span>Password</span>
                        <input v-model="userForm.password" type="password" placeholder="Minimum 8 characters">
                    </label>
                    <label>
                        <span>Confirm password</span>
                        <input v-model="userForm.password_confirmation" type="password" placeholder="Repeat password">
                    </label>
                    <button :disabled="loading.register" type="submit">
                        {{ loading.register ? 'Creating user...' : 'Register user' }}
                    </button>
                </form>

                <div v-if="authUser" class="workspace">
                    <div class="workspace-head">
                        <div>
                            <h2>Tenant dashboard</h2>
                            <p>Logged in as {{ authUser.name }} ({{ authUser.email }})</p>
                        </div>
                        <button class="ghost" @click="logout">Logout</button>
                    </div>

                    <form class="form-grid compact" @submit.prevent="saveProject">
                        <label>
                            <span>Project name</span>
                            <input v-model="projectForm.name" type="text" placeholder="CRM migration">
                        </label>
                        <label>
                            <span>Status</span>
                            <select v-model="projectForm.status">
                                <option value="draft">Draft</option>
                                <option value="active">Active</option>
                                <option value="completed">Completed</option>
                            </select>
                        </label>
                        <label class="full">
                            <span>Description</span>
                            <textarea v-model="projectForm.description" rows="4" placeholder="Notes for this company project"></textarea>
                        </label>
                        <button :disabled="loading.project" type="submit">
                            {{ loading.project ? 'Saving...' : editingProjectId ? 'Update project' : 'Create project' }}
                        </button>
                    </form>

                    <div class="project-list">
                        <article v-for="project in projects" :key="project.id" class="project-card">
                            <div>
                                <h3>{{ project.name }}</h3>
                                <p>{{ project.description || 'No description added.' }}</p>
                                <small>Status: {{ project.status }}</small>
                            </div>
                            <div class="actions">
                                <button class="ghost" @click="editProject(project)">Edit</button>
                                <button class="danger" @click="deleteProject(project.id)">Delete</button>
                            </div>
                        </article>
                    </div>
                </div>
            </template>

            <div v-if="message.text" :class="['message', message.type]">
                {{ message.text }}
            </div>
            <div v-if="errors.length" class="message error">
                <div v-for="error in errors" :key="error">{{ error }}</div>
            </div>
        </section>
    </main>
</template>

<script setup>
import axios from 'axios';
import { computed, onMounted, reactive, ref } from 'vue';

const props = defineProps({
    mode: { type: String, required: true },
    tenant: { type: Object, default: null },
    host: { type: String, required: true },
    scheme: { type: String, required: true },
    port: { type: Number, default: null },
    centralDomains: { type: Array, default: () => [] },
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

const companyResult = ref(null);
const authMode = ref('login');
const authUser = ref(null);
const projects = ref([]);
const editingProjectId = ref(null);

const tokenKey = computed(() => `tenant-token:${window.location.host}`);
const authHeaders = computed(() => localStorage.getItem(tokenKey.value)
    ? { Authorization: `Bearer ${localStorage.getItem(tokenKey.value)}` }
    : {});

const modeLabel = computed(() => props.mode === 'central' ? 'Central app' : 'Tenant app');
const heading = computed(() => props.mode === 'central'
    ? 'Create companies with their own subdomain and isolated database'
    : 'Tenant login, user registration, and CRUD inside one isolated database');
const description = computed(() => props.mode === 'central'
    ? 'This screen creates the tenant, domain, tenant database, and first owner user.'
    : 'This screen runs inside the current tenant subdomain and works only with that tenant database.');

const api = axios.create({
    headers: {
        Accept: 'application/json',
    },
});

function setMessage(text, type = 'info') {
    message.text = text;
    message.type = type;
}

function setErrors(error) {
    const responseErrors = error?.response?.data?.errors;
    errors.value = responseErrors
        ? Object.values(responseErrors).flat()
        : [error?.response?.data?.message || error?.message || 'Something went wrong.'];
}

function clearFeedback() {
    errors.value = [];
    setMessage('');
}

async function registerCompany() {
    clearFeedback();
    loading.company = true;

    try {
        const { data } = await api.post('/api/tenants/register', companyForm);
        companyResult.value = data;
        setMessage(data.message, 'success');
        Object.assign(companyForm, {
            company_name: '',
            name: '',
            email: '',
            password: '',
            password_confirmation: '',
        });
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
        const { data } = await api.post('/api/login', loginForm);
        localStorage.setItem(tokenKey.value, data.token);
        authUser.value = data.user;
        setMessage(data.message, 'success');
        await loadMe();
        await loadProjects();
    } catch (error) {
        setErrors(error);
    } finally {
        loading.login = false;
    }
}

async function registerUser() {
    clearFeedback();
    loading.register = true;

    try {
        const { data } = await api.post('/api/register', userForm);
        localStorage.setItem(tokenKey.value, data.token);
        authUser.value = data.user;
        setMessage(data.message, 'success');
        authMode.value = 'login';
        Object.assign(userForm, {
            name: '',
            email: '',
            password: '',
            password_confirmation: '',
        });
        await loadProjects();
    } catch (error) {
        setErrors(error);
    } finally {
        loading.register = false;
    }
}

async function loadMe() {
    const { data } = await api.get('/api/me', {
        headers: authHeaders.value,
    });

    authUser.value = data.user;
}

async function loadProjects() {
    const { data } = await api.get('/api/projects', {
        headers: authHeaders.value,
    });

    projects.value = data;
}

async function saveProject() {
    clearFeedback();
    loading.project = true;

    try {
        const request = editingProjectId.value
            ? api.put(`/api/projects/${editingProjectId.value}`, projectForm, { headers: authHeaders.value })
            : api.post('/api/projects', projectForm, { headers: authHeaders.value });

        await request;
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
        await api.delete(`/api/projects/${id}`, {
            headers: authHeaders.value,
        });
        setMessage('Project deleted successfully.', 'success');
        if (editingProjectId.value === id) {
            resetProjectForm();
        }
        await loadProjects();
    } catch (error) {
        setErrors(error);
    }
}

async function logout() {
    clearFeedback();

    try {
        await api.post('/api/logout', {}, {
            headers: authHeaders.value,
        });
    } finally {
        localStorage.removeItem(tokenKey.value);
        authUser.value = null;
        projects.value = [];
        resetProjectForm();
        setMessage('Logged out successfully.', 'success');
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

onMounted(async () => {
    if (props.mode !== 'tenant' || !localStorage.getItem(tokenKey.value)) {
        return;
    }

    try {
        await loadMe();
        await loadProjects();
    } catch (error) {
        localStorage.removeItem(tokenKey.value);
        setErrors(error);
    }
});
</script>

<style scoped>
.shell {
    width: min(1120px, calc(100vw - 32px));
    margin: 0 auto;
    padding: 48px 0 72px;
}

.hero {
    padding: 36px;
}

.eyebrow {
    margin: 0 0 10px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--primary);
    font-size: 0.78rem;
    font-weight: 700;
}

h1 {
    margin: 0;
    font-size: clamp(2.4rem, 5vw, 4.5rem);
    line-height: 0.98;
    max-width: 12ch;
}

.lead {
    max-width: 64ch;
    color: var(--muted);
    font-size: 1.05rem;
    line-height: 1.7;
}

.meta {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    color: var(--muted);
    font-size: 0.95rem;
}

.panel {
    background: var(--surface);
    backdrop-filter: blur(16px);
    border: 1px solid var(--line);
    border-radius: 28px;
    box-shadow: var(--shadow);
    padding: 32px;
}

.form-grid {
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(2, minmax(0, 1fr));
}

.form-grid.compact {
    margin-top: 24px;
}

.form-grid label.full {
    grid-column: 1 / -1;
}

label {
    display: flex;
    flex-direction: column;
    gap: 8px;
    color: var(--muted);
    font-weight: 600;
}

input,
select,
textarea,
button {
    font: inherit;
}

input,
select,
textarea {
    width: 100%;
    border: 1px solid var(--line);
    border-radius: 16px;
    padding: 14px 16px;
    background: var(--surface-strong);
    color: var(--text);
}

textarea {
    resize: vertical;
}

button {
    border: 0;
    border-radius: 16px;
    padding: 14px 18px;
    background: var(--primary);
    color: white;
    cursor: pointer;
    transition: transform 120ms ease, background 120ms ease;
}

button:hover {
    transform: translateY(-1px);
    background: var(--primary-deep);
}

button:disabled {
    opacity: 0.7;
    cursor: progress;
}

.ghost {
    background: transparent;
    color: var(--primary);
    border: 1px solid rgba(162, 71, 28, 0.28);
}

.danger {
    background: rgba(180, 35, 24, 0.12);
    color: var(--danger);
}

.tabs {
    display: flex;
    gap: 10px;
    margin-bottom: 24px;
}

.tabs button.active {
    background: var(--primary-deep);
}

.workspace {
    margin-top: 32px;
    border-top: 1px solid var(--line);
    padding-top: 28px;
}

.workspace-head {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    align-items: start;
}

.project-list {
    display: grid;
    gap: 16px;
    margin-top: 28px;
}

.project-card {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    border: 1px solid var(--line);
    border-radius: 22px;
    padding: 20px;
    background: rgba(255, 255, 255, 0.55);
}

.project-card h3 {
    margin: 0 0 8px;
}

.project-card p {
    margin: 0 0 8px;
    color: var(--muted);
}

.actions {
    display: flex;
    gap: 10px;
    align-items: start;
}

.message {
    margin-top: 24px;
    border-radius: 18px;
    padding: 14px 16px;
}

.message.success {
    background: rgba(31, 122, 75, 0.12);
    color: var(--success);
}

.message.error {
    background: rgba(180, 35, 24, 0.1);
    color: var(--danger);
}

@media (max-width: 720px) {
    .shell {
        width: min(100vw - 18px, 100%);
        padding-top: 24px;
    }

    .hero,
    .panel {
        padding: 20px;
    }

    .form-grid,
    .workspace-head,
    .project-card {
        grid-template-columns: 1fr;
        display: grid;
    }

    .actions {
        justify-content: start;
    }
}
</style>
