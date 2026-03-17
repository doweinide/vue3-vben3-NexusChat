<script setup lang="ts">
import { RouterView } from 'vue-router';
</script>

<template>
  <div
    class="flex min-h-screen justify-center bg-gray-100 font-sans text-gray-800"
  >
    <div
      class="relative flex h-screen w-full max-w-md flex-col overflow-hidden bg-white shadow-2xl"
    >
      <RouterView />
    </div>
  </div>
</template>
