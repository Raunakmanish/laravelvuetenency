<template>
    <div class="page-stack">
        <h2>Create company</h2>
        <form class="form-grid" @submit.prevent="submitForm">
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
            <button :disabled="isLoading" type="submit">
                {{ isLoading ? 'Creating company...' : 'Create company' }}
            </button>
        </form>

        <div v-if="companyResult" class="message success">
            <div>{{ companyResult.message }}</div>
            <div v-if="companyResult.tenant?.frontend_url">
                Frontend URL:
                <a :href="companyResult.tenant.frontend_url">{{ companyResult.tenant.frontend_url }}</a>
            </div>
            <div v-if="companyResult.tenant?.api_url">API URL: {{ companyResult.tenant.api_url }}</div>
            <div v-if="companyResult.tenant?.database">Database: {{ companyResult.tenant.database }}</div>
        </div>
    </div>
</template>

<script setup>
import { inject } from 'vue';

defineProps({
    companyForm: { type: Object, required: true },
    companyResult: { type: Object, default: null },
    isLoading: { type: Boolean, default: false },
});

const tenantApp = inject('tenantApp');

async function submitForm() {
    await tenantApp.registerCompany();
}
</script>
