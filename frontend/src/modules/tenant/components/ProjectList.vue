<template>
    <div class="project-list">
        <article v-for="project in projects" :key="project.id" class="project-card">
            <div>
                <h3>{{ project.name }}</h3>
                <p>{{ project.description || 'No description added.' }}</p>
                <small>Status: {{ project.status }}</small>
            </div>
            <div class="actions">
                <button class="ghost" @click="$emit('edit-project', project)">Edit</button>
                <button class="danger" @click="$emit('delete-project', project.id)">Delete</button>
            </div>
        </article>
    </div>
</template>

<script setup>
defineProps({
    projects: { type: Array, default: () => [] },
});

defineEmits(['edit-project', 'delete-project']);
</script>
