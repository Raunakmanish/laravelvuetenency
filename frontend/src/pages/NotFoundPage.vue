<template>
    <main class="shell">
        <section class="hero">
            <p class="eyebrow">404</p>
            <h1>Page not found</h1>
            <p class="lead">The page you requested is not available in this application.</p>
            <div class="meta">
                <span>Path: {{ $route.fullPath }}</span>
            </div>
        </section>

        <section class="panel page-stack">
            <p class="lead">Try one of these valid routes.</p>
            <div class="route-links">
                <RouterLink class="ghost-link" to="/">Home</RouterLink>
                <RouterLink class="ghost-link" to="/login">Login</RouterLink>
                <RouterLink class="ghost-link" to="/register">Register</RouterLink>
                <RouterLink class="ghost-link" to="/dashboard">Dashboard</RouterLink>
            </div>
        </section>
    </main>
</template>
