<template>
    <div class="page-stack">
        <h2>Tenant login</h2>
        <form class="form-grid" @submit.prevent="submitForm">
            <label>
                <span>Email</span>
                <input v-model="form.email" type="email" placeholder="user@company.com">
            </label>
            <label>
                <span>Password</span>
                <input v-model="form.password" type="password" placeholder="Your password">
            </label>
            <button :disabled="isLoading" type="submit">
                {{ isLoading ? 'Logging in...' : 'Login' }}
            </button>
        </form>

        <div class="auth-link-row">
            <span>Don't have an account?</span>
            <RouterLink class="text-link" to="/register">Register</RouterLink>
        </div>
    </div>
</template>

<script setup>
import { inject } from 'vue';
import { useRouter } from 'vue-router';

defineProps({
    form: { type: Object, required: true },
    isLoading: { type: Boolean, default: false },
});

const tenantApp = inject('tenantApp');
const router = useRouter();

async function submitForm() {
    const ok = await tenantApp.login();

    if (ok) {
        router.push({ name: 'tenant-dashboard' });
    }
}
</script>
