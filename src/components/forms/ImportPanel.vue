<script>
import { addTitleToYaml } from '@/utils/composeYaml'
import composerize from 'composerize'

export default {
  emits: ['update', 'close'],
  data() {
    return {
      activeTab: 0,
      dropFiles: {},
      dockerCliCommands: '',
      dockerComposeCommands: '',
      errors: '',
      dropText: this.$t('Drop your Docker Compose file here or click to upload'),
      uploadIcon: 'upload',
    }
  },
  methods: {
    /**
     * @description: Emit Event to tell parent Update
     * @return {*} void
     */
    emitSubmit() {
      switch (this.activeTab) {
        case 0:
          this.dockerComposeCommands = addTitleToYaml(this.dockerComposeCommands)
          this.errors = ''
          this.$emit('update', this.dockerComposeCommands)
          this.$emit('close')
          break
        case 1: {
          const cleanedCommand = this.dockerCliCommands.replace(/`#.*?`/g, '').replace(/#.*$/gm, '').trim()
          // a docker run command has no `$$` escape, the form reads compose: keep two typed dollars two
          this.dockerComposeCommands = composerize(cleanedCommand).replaceAll('$$', () => '$$$$')
          this.dockerComposeCommands = addTitleToYaml(this.dockerComposeCommands)
          this.$emit('update', this.dockerComposeCommands)
          this.$emit('close')
          break
        }
      }
    },

    onSelect(val) {
      const _this = this
      const reader = new FileReader()
      if (typeof FileReader === 'undefined') {
        this.$buefy.toast.open({
          duration: 3000,
          message: this.$t('Your browser does not support file reading.'),
          type: 'is-danger',
        })
        return
      }
      reader.readAsText(val)
      reader.onload = function () {
        _this.dockerComposeCommands = this.result
      }
    },

  },
}
</script>

<template>
  <div class="modal-card">
    <!-- Modal-Card Header Start -->
    <header class="modal-card-head">
      <div class="is-flex-grow-1">
        <h3 class="title is-header">
          {{ $t('Import') }}
        </h3>
      </div>
    </header>
    <!-- Modal-Card Header End -->
    <!-- Modal-Card Body Start -->
    <section class="modal-card-body">
      <b-tabs v-model="activeTab" :animated="false">
        <b-tab-item label="Docker Compose">
          <b-field :message="errors" :type="{ 'is-danger': !!errors }">
            <b-input v-model="dockerComposeCommands" :placeholder="$t('Notice: If there are multiple services, only the first set can be analyzed correctly')" class="import-area" type="textarea" />
          </b-field>

          <b-upload v-model="dropFiles" accept=".yaml,.yml" drag-drop expanded @update:model-value="onSelect">
            <section class="section">
              <div class="content has-text-centered">
                <p>
                  <b-icon :icon="uploadIcon" custom-size="is-size-2" size="is-40" />
                </p>
                <p class="has-text-full-03">
                  {{ dropText }}
                </p>
              </div>
            </section>
          </b-upload>
        </b-tab-item>
        <b-tab-item label="Docker CLI">
          <b-field :message="errors" :type="{ 'is-danger': !!errors }" class="mb-0">
            <b-input v-model="dockerCliCommands" class="import-area-cli" type="textarea" />
          </b-field>
        </b-tab-item>

      </b-tabs>
    </section>
    <!-- Modal-Card Body End -->
    <!-- Modal-Card Footer Start -->
    <footer class="modal-card-foot is-flex is-align-items-center">
      <div class="is-flex-grow-1 has-text-full-04" />
      <div>
        <b-button :label="$t('Cancel')" rounded @click="$emit('close')" />
        <b-button :label="$t('Submit')" rounded type="is-primary" @click="emitSubmit" />
      </div>
    </footer>
    <!-- Modal-Card Footer End -->
  </div>
</template>

<style lang="scss" scoped>
.import-area {
  ::v-deep .textarea {
    height: 22rem;
  }
}

.import-area-cli {
  ::v-deep .textarea {
    height: 30rem;
  }
}

.control {
  min-height: 7.25rem;

  .section {
    padding: 0.84375rem;
  }
}
</style>
