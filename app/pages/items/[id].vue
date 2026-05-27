<script setup lang="ts">
const route = useRoute()
const id = route.params.id
</script>

<template>
  <div>item: {{ id }}</div>
</template>
