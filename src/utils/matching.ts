import type { MatchResult, StudentProfile } from '../types';

function normalizeSkill(skill: string): string {
  return skill.trim().toLowerCase();
}

function skillsOverlap(sourceSkills: string[], targetSkills: string[]): string[] {
  const matched: string[] = [];
  for (const src of sourceSkills) {
    const srcNorm = normalizeSkill(src);
    if (!srcNorm) continue;
    const isHit = targetSkills.some((tgt) => {
      const tgtNorm = normalizeSkill(tgt);
      if (!tgtNorm) return false;
      if (srcNorm === tgtNorm) return true;
      if (srcNorm.includes(tgtNorm) || tgtNorm.includes(srcNorm)) return true;
      // Map clear web development aliases
      if (
        (srcNorm === 'html' && tgtNorm.includes('web')) ||
        (srcNorm.includes('web') && tgtNorm === 'html')
      ) {
        return true;
      }
      return false;
    });
    if (isHit && !matched.includes(src)) {
      matched.push(src);
    }
  }
  return matched;
}

export function computeStudentMatches(
  currentStudent: StudentProfile,
  candidates: StudentProfile[]
): MatchResult[] {
  return candidates
    .filter((candidate) => candidate.id !== currentStudent.id)
    .map((peer) => {
      const iCanTeachPeer = skillsOverlap(currentStudent.teachSkills, peer.learnSkills);
      const peerCanTeachMe = skillsOverlap(peer.teachSkills, currentStudent.learnSkills);

      const myInterestsNorm = new Set(currentStudent.interests.map(normalizeSkill));
      const sharedInterests = peer.interests.filter((i) =>
        myInterestsNorm.has(normalizeSkill(i))
      );

      const myAvailNorm = new Set(currentStudent.availability.map(normalizeSkill));
      const sharedAvailability = peer.availability.filter((a) =>
        myAvailNorm.has(normalizeSkill(a))
      );

      const isMutual = iCanTeachPeer.length > 0 && peerCanTeachMe.length > 0;

      // Transparent, deterministic scoring (0 - 100)
      const teachScore = Math.min(35, iCanTeachPeer.length * 25);
      const learnScore = Math.min(35, peerCanTeachMe.length * 25);
      const mutualBonus = isMutual ? 15 : 0;
      const interestScore = Math.min(8, sharedInterests.length * 4);
      const availabilityScore = Math.min(7, sharedAvailability.length * 7);

      const matchScore = Math.min(
        100,
        teachScore + learnScore + mutualBonus + interestScore + availabilityScore
      );

      const reasons: string[] = [];
      if (isMutual) {
        reasons.push(
          `Mutual skill exchange: You teach ${iCanTeachPeer.join(', ')} while ${peer.fullName.split(' ')[0]} teaches ${peerCanTeachMe.join(', ')}.`
        );
      } else {
        if (peerCanTeachMe.length > 0) {
          reasons.push(
            `${peer.fullName.split(' ')[0]} can teach ${peerCanTeachMe.join(', ')} which matches your learning goals.`
          );
        }
        if (iCanTeachPeer.length > 0) {
          reasons.push(
            `You can mentor ${peer.fullName.split(' ')[0]} in ${iCanTeachPeer.join(', ')}.`
          );
        }
      }
      if (sharedInterests.length > 0) {
        reasons.push(`Shared interests: ${sharedInterests.join(', ')}.`);
      }
      if (sharedAvailability.length > 0) {
        reasons.push(`Overlapping schedule: ${sharedAvailability.join(', ')}.`);
      }
      if (reasons.length === 0) {
        reasons.push(
          `Active peer in ${peer.department} offering ${peer.teachSkills.slice(0, 2).join(', ') || 'peer mentoring'}.`
        );
      }

      return {
        peer,
        matchScore,
        isMutual,
        iCanTeachPeer,
        peerCanTeachMe,
        sharedInterests,
        sharedAvailability,
        reasons,
      };
    })
    .sort((a, b) => {
      if (a.isMutual !== b.isMutual) return a.isMutual ? -1 : 1;
      return b.matchScore - a.matchScore;
    });
}
