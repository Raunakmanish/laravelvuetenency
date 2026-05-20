<template>
    <section class="hero">
        <p class="eyebrow">{{ eyebrow }}</p>
        <h1>{{ title }}</h1>
        <p class="lead">{{ description }}</p>
        <div class="meta">
            <span v-for="item in metaItems" :key="item">{{ item }}</span>
        </div>
    </section>
</template>

<script setup>
defineProps({
    eyebrow: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    metaItems: { type: Array, default: () => [] },
});
</script>
