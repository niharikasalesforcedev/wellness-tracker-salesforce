import { LightningElement, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

// Apex
import getCurrentUserProfileId
    from '@salesforce/apex/HabitLogController.getCurrentUserProfileId';
import getUserHabits
    from '@salesforce/apex/HabitLogController.getUserHabits';
import logHabitToday
    from '@salesforce/apex/HabitLogController.logHabitToday';
import getCurrentStreak
    from '@salesforce/apex/HabitLogController.getCurrentStreak';

export default class Logtodayhabit extends LightningElement {

    @track habitOptions = [];
    selectedHabit;
    userProfileId;
    streakCount;
    isLoading = false;

    connectedCallback() {
        this.loadUserProfile();
        this.loadStreak();
    }

    loadUserProfile() {
        getCurrentUserProfileId()
            .then(profileId => {
                this.userProfileId = profileId;
                this.loadHabits();
            })
            .catch(() => {
                this.showToast(
                    'Error',
                    'User profile not linked to this user',
                    'error'
                );
            });
    }

    loadHabits() {
        getUserHabits({ userProfileId: this.userProfileId })
            .then(result => {
                this.habitOptions = result.map(h => ({
                    label: h.Name,
                    value: h.Id
                }));
            })
            .catch(() => {
                this.showToast(
                    'Info',
                    'No habits found for this user',
                    'info'
                );
            });
    }

    loadStreak() {
        getCurrentStreak()
            .then(result => {
                this.streakCount = result;
            })
            .catch(() => {
                this.streakCount = 0;
            });
    }

    handleHabitChange(event) {
        this.selectedHabit = event.detail.value;
    }

    handleLog() {
        if (!this.selectedHabit) {
            this.showToast(
                'Warning',
                'Please select a habit',
                'warning'
            );
            return;
        }

        this.isLoading = true;

        logHabitToday({ habitId: this.selectedHabit })
            .then(() => {
                this.showToast(
                    'Success',
                    'Habit logged successfully!',
                    'success'
                );
                this.loadStreak();
            })
            .catch(error => {
                this.showToast(
                    'Error',
                    error.body.message,
                    'error'
                );
            })
            .finally(() => {
                this.isLoading = false;
            });
    }

    showToast(title, message, variant) {
        this.dispatchEvent(
            new ShowToastEvent({
                title,
                message,
                variant
            })
        );
    }
}
