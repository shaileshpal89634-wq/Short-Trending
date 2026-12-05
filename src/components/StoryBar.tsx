import React from 'react';
import { Plus } from 'lucide-react';
import { UserStoryGroup } from '../types';

interface StoryBarProps {
  storyGroups: UserStoryGroup[];
  onSelectStoryGroup: (group: UserStoryGroup, index: number) => void;
  onOpenStoryCreator: () => void;
}

export const StoryBar: React.FC<StoryBarProps> = ({
  storyGroups,
  onSelectStoryGroup,
  onOpenStoryCreator,
}) => {
  return (
    <div className="w-full bg-[#0a0414]/90 backdrop-blur-md border-b border-purple-900/30 py-2.5 px-3 select-none">
      <div className="flex gap-3.5 overflow-x-auto scrollbar-none items-center">
        {storyGroups.map((group, idx) => {
          const isMe = group.isCurrentUser;
          const hasStories = group.stories && group.stories.length > 0;

          return (
            <button
              key={group.userId}
              onClick={() => {
                if (isMe && !hasStories) {
                  onOpenStoryCreator();
                } else {
                  onSelectStoryGroup(group, idx);
                }
              }}
              className="flex flex-col items-center gap-1 shrink-0 group cursor-pointer focus:outline-none"
            >
              <div className="relative">
                {/* Gradient ring for unseen, subtle ring for seen/no stories */}
                <div
                  className={`p-[2.5px] rounded-full transition-transform duration-200 group-hover:scale-105 ${
                    isMe && !hasStories
                      ? 'bg-transparent'
                      : group.hasUnseen
                      ? 'bg-gradient-to-tr from-[#ff167f] via-[#c026d3] to-[#fbbf24] shadow-[0_0_12px_rgba(255,22,127,0.4)]'
                      : 'bg-zinc-700/60'
                  }`}
                >
                  <div className="p-[2px] bg-[#0a0414] rounded-full">
                    <img
                      src={group.avatar}
                      alt={group.name}
                      className="w-16 h-16 sm:w-17 sm:h-17 rounded-full object-cover"
                    />
                  </div>
                </div>

                {/* Plus (+) badge on Your Story */}
                {isMe && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenStoryCreator();
                    }}
                    className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] text-white flex items-center justify-center border-2 border-[#0a0414] shadow-md hover:scale-110 active:scale-95 transition-transform"
                    title="Add to your story"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}

                {/* Sponsored AD Badge */}
                {group.isSponsored && (
                  <div className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 text-[8px] font-black text-white shadow-md border border-white/20">
                    AD
                  </div>
                )}
              </div>

              {/* Username label */}
              <span className="text-[11px] font-medium text-zinc-300 max-w-[70px] truncate text-center group-hover:text-white transition-colors">
                {isMe ? 'Your story' : group.username}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
