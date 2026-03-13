import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Time "mo:core/Time";

actor {
  type Activities = {
    colors : Bool;
    letters : Bool;
    words : Bool;
  };

  type PlayerProgress = {
    totalStars : Nat;
    lastCompleted : ?Text;
    activities : Activities;
    lastActivityTime : Int;
    sessionStartTime : Int;
    hintsUsed : Nat;
    consecutiveDays : Nat;
    currentStreak : Nat;
  };

  module PlayerProgress {
    public func compare(progress1 : PlayerProgress, progress2 : PlayerProgress) : Order.Order {
      Nat.compare(progress1.totalStars, progress2.totalStars);
    };
  };

  let progressMap = Map.empty<Text, PlayerProgress>();

  public shared ({ caller }) func saveProgress(sessionId : Text, totalStars : Nat, lastCompleted : ?Text, colors : Bool, letters : Bool, words : Bool) : async () {
    let newProgress : PlayerProgress = {
      totalStars;
      lastCompleted;
      activities = {
        colors;
        letters;
        words;
      };
      lastActivityTime = Time.now();
      sessionStartTime = Time.now();
      hintsUsed = 0;
      consecutiveDays = 0;
      currentStreak = 0;
    };
    progressMap.add(sessionId, newProgress);
  };

  public query ({ caller }) func getProgress(sessionId : Text) : async PlayerProgress {
    switch (progressMap.get(sessionId)) {
      case (null) { Runtime.trap("No progress found for this session") };
      case (?progress) { progress };
    };
  };

  public query ({ caller }) func getAllProgress() : async [PlayerProgress] {
    progressMap.values().toArray();
  };

  public query ({ caller }) func getTopPlayers(limit : Nat) : async [PlayerProgress] {
    let allProgress = progressMap.values().toArray().sort();
    let takeCount = Nat.min(limit, allProgress.size());
    allProgress.sliceToArray(0, takeCount);
  };
};
