<template>
    <main class="shell">
        <HeroSection
            :eyebrow="eyebrow"
            :title="title"
            :description="description"
            :meta-items="metaItems"
        />

        <section class="panel">
            <router-view />
            <FeedbackMessages :message="message" :errors="errors" />
        </section>
    </main>
</template>

<script setup>
import HeroSection from './HeroSection.vue';
import FeedbackMessages from '../ui/FeedbackMessages.vue';

defineProps({
    eyebrow: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    metaItems: { type: Array, default: () => [] },
    message: { type: Object, required: true },
    errors: { type: [Array, Object], default: () => [] },
});
</script>
