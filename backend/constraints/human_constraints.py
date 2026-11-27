class HumanConstraints:

    def __init__(
        self,
        patience_budget=10,
        memory_limit=5,
        vision_limit=5,
        enabled=True
    ):

        self.enabled = enabled

        self.patience_budget = patience_budget
        self.memory_limit = memory_limit
        self.vision_limit = vision_limit

        self.actions_taken = 0
        self.memory = []

    def check_patience(self):

        if not self.enabled:
            return True

        return self.actions_taken < self.patience_budget

    def record_action(self):

        if not self.enabled:
            return True

        if self.check_patience():
            self.actions_taken += 1
            return True

        return False

    def remember(self, information):

        if not self.enabled:
            return

        self.memory.append(information)

        if len(self.memory) > self.memory_limit:
            self.memory.pop(0)

    def recall(self):

        if not self.enabled:
            return []

        return self.memory

    def limit_vision(self, screen_elements):

        if not self.enabled:
            return screen_elements

        return screen_elements[:self.vision_limit]

    def get_status(self):

        return {
            "constraints_enabled": self.enabled,

            "patience_budget": (
                self.patience_budget if self.enabled else None
            ),

            "actions_taken": self.actions_taken,

            "remaining_patience": (
                max(
                    0,
                    self.patience_budget - self.actions_taken
                )
                if self.enabled else None
            ),

            "memory_limit": (
                self.memory_limit if self.enabled else None
            ),

            "stored_memories": len(self.memory),

            "vision_limit": (
                self.vision_limit if self.enabled else None
            )
        }