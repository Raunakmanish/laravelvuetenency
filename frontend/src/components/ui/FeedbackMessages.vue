<template>
    <div v-if="message.text" :class="['message', message.type]">{{ message.text }}</div>
    <div v-if="normalizedErrors.length" class="message error">
        <div v-for="error in normalizedErrors" :key="error">{{ error }}</div>
    </div>
</template>

<script setup>
import { computed, isRef } from 'vue';

const props = defineProps({
    message: { type: Object, required: true },
    errors: { type: [Array, Object], default: () => [] },
});

const normalizedErrors = computed(() => isRef(props.errors) ? props.errors.value : props.errors);
</script>
