<template>
    <div v-if="user" class="workspace">
        <div class="workspace-head">
            <div>
                <h2>Tenant dashboard</h2>
                <p>Logged in as {{ user.name }} ({{ user.email }})</p>
            </div>
            <button class="ghost" @click="handleLogout">Logout</button>
        </div>

        <ProjectForm
            :project-form="projectForm"
            :editing-project-id="editingProjectId"
            :is-loading="isLoading"
            @submit="handleProjectSubmit"
        />

        <ProjectList
            :projects="projects"
            @edit-project="handleProjectEdit"
            @delete-project="handleProjectDelete"
        />
    </div>

    <div v-else class="page-stack">
        <h2>Loading dashboard...</h2>
        <p class="lead">Checking your session and loading tenant data.</p>
    </div>
</template>

<script setup>
import { inject } from 'vue';
import { useRouter } from 'vue-router';
import ProjectForm from '../components/ProjectForm.vue';
import ProjectList from '../components/ProjectList.vue';

defineProps({
    user: { type: Object, default: null },
    projects: { type: Array, default: () => [] },
    projectForm: { type: Object, required: true },
    editingProjectId: { type: [Number, String, null], default: null },
    isLoading: { type: Boolean, default: false },
});

const tenantApp = inject('tenantApp');
const router = useRouter();

async function handleLogout() {
    await tenantApp.logout();
    router.push({ name: 'tenant-login' });
}

async function handleProjectSubmit() {
    await tenantApp.saveProject();
}

function handleProjectEdit(project) {
    tenantApp.editProject(project);
}

async function handleProjectDelete(id) {
    await tenantApp.deleteProject(id);
}
</script>
