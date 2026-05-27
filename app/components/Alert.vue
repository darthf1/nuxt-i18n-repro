<script setup lang="ts">
import type { BAlertProps } from 'bootstrap-vue-next'

withDefaults(defineProps<BAlertProps & {
  heading?: string
  show?: boolean
}>(), {
  fade: true,
  heading: undefined,
  show: true,
  variant: 'warning',
})
</script>

<template>
  <div />
</template>
