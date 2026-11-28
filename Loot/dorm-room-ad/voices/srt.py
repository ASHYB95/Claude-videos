# Build loot-dorm-room.srt from the VO placement in audio/mix.py and measured phrase pauses.
import os
here = os.path.dirname(os.path.abspath(__file__))
C = [(0.25, 0.98, "A dorm room."), (1.34, 1.90, "A phone."), (2.31, 4.24, "More firepower than any boardroom."),
     (4.55, 5.28, "This is LOOT."), (5.68, 7.59, "Brands post paid video missions."),
     (7.80, 9.41, "Pick one with a guaranteed reward,"), (9.65, 10.91, "follow the ready-made brief,"),
     (11.24, 12.15, "film it on your phone,"), (12.55, 13.28, "and drop the loot."),
     (14.30, 14.87, "Approved?"), (15.36, 16.19, "Bag secured."), (16.55, 18.12, "Cash out straight to UPI."),
     (18.75, 19.48, "No boss."), (19.68, 20.44, "No schedule."), (21.10, 21.38, "LOOT."), (21.78, 22.72, "Secure the bag.")]
def ts(t): s = t % 60; return f'00:00:{int(s):02d},{int(round((s % 1) * 1000)):03d}'.replace(',1000', ',999')
with open(os.path.join(os.path.dirname(here), 'loot-dorm-room.srt'), 'w') as f:
    for i, (a, b, txt) in enumerate(C, 1):
        b = b + 0.15 if i == len(C) else min(b + 0.15, C[i][0] - 0.02)
        f.write(f'{i}\n{ts(a)} --> {ts(b)}\n{txt}\n\n')
print(len(C), 'cues')
