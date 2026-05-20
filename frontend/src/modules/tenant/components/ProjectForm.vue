<template>
    <form class="form-grid compact" @submit.prevent="$emit('submit')">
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
        <button :disabled="isLoading" type="submit">
            {{ isLoading ? 'Saving...' : editingProjectId ? 'Update project' : 'Create project' }}
        </button>
    </form>
</template>

<script setup>
defineProps({
    projectForm: { type: Object, required: true },
    editingProjectId: { type: [Number, String, null], default: null },
    isLoading: { type: Boolean, default: false },
});

defineEmits(['submit']);
</script>
