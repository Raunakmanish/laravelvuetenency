<template>
    <div class="page-stack">
        <h2>Register user</h2>
        <form class="form-grid" @submit.prevent="submitForm">
            <label>
                <span>Name</span>
                <input v-model="form.name" type="text" placeholder="Team member name">
            </label>
            <label>
                <span>Email</span>
                <input v-model="form.email" type="email" placeholder="member@company.com">
            </label>
            <label>
                <span>Password</span>
                <input v-model="form.password" type="password" placeholder="Minimum 8 characters">
            </label>
            <label>
                <span>Confirm password</span>
                <input v-model="form.password_confirmation" type="password" placeholder="Repeat password">
            </label>
            <button :disabled="isLoading" type="submit">
                {{ isLoading ? 'Creating user...' : 'Register user' }}
            </button>
        </form>

        <div class="auth-link-row">
            <span>Already have an account?</span>
            <RouterLink class="text-link" to="/login">Login</RouterLink>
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
    const ok = await tenantApp.registerUser();

    if (ok) {
        router.push({ name: 'tenant-dashboard' });
    }
}
</script>
