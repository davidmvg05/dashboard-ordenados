export default defineAppConfig({
  ui: {
    modal: {
      slots: {
        content: 'divide-y-0',
        header: 'border-0',
        body: 'border-0',
        footer: 'border-0'
      }
    },
    commandPalette: {
      slots: {
        root: 'divide-y-0',
        content: 'divide-y-0'
      }
    },
    dropdownMenu: {
      slots: {
        content: 'divide-y-0',
        separator: 'hidden'
      }
    }
  }
})
